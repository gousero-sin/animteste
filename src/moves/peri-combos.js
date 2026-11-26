// Peri, o Cometa — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Nenhum combo fica parado na
// frente do oponente: todos desenham uma curva em volta dele, e o caminho é contínuo (nada de teleporte).
// Leve: → Rasante (atravessa três vezes, a cauda de poeira bate depois de cada passagem); ↓ Poeira Baixa (uma volta
// rente ao chão em torno dos pés dele, ida e volta, e a cabeçada); ↑ Subida ao Afélio (leva o oponente numa meia elipse
// até o alto, para com ele um instante e desce junto); ← Meia Órbita (meia volta por cima, fica nas costas e a cauda de
// íons fura de lá).
// Chute: parado Cauda Dupla (cinco chutes girando, as caudas batem entre eles); → Elipse Longa (empurra, some num arco
// alto por cima e volta correndo pelas costas); ↓ Chuva de Lascas (rasteira, as lascas do núcleo caem uma a uma e ele
// pisa por último); ↑ Estilingue (uma volta inteira em volta do oponente no ar, cada vez mais rápida, e a voadora no
// periélio); ← Captura (agarra o braço e os dois giram um em volta do outro: quem sai voando é o oponente, do outro lado).
'use strict';

// passagem rente ao chão que atravessa o oponente, virado para onde corre (a cauda bate depois que ele passa)
function cmtPass(M, F, O, f, f0, f1, gap) { cmtSkimThrough(M, F, O, f, f0, f1, gap); }
// vira para o oponente (entre uma passagem e outra)
function cmtFaceO(F, O) { F.face = sgn(O.x - F.x) || F.face; }
// volta inteira no ar em volta de (cx, cy), da posição atual, subindo primeiro; acelera (Kepler: rápido ao fechar)
function cmtLoopAir(M, F, O, f, f0, f1, cx, cy, r) {
  if (f < f0 || f > f1) return;
  if (f === f0) {
    F.cmtLa0 = Math.atan2(-(F.y - cy), F.x - cx);
    F.cmtLdir = F.x >= cx ? 1 : -1;
  }
  const u = Ease.i2((f - f0 + 1) / (f1 - f0 + 1)), a = F.cmtLa0 + F.cmtLdir * TAU * u;
  const tx = cx + Math.cos(a) * r, ty = cy - Math.sin(a) * r;
  cmtGoTo(F, tx, ty);
  F.noPush = 1;
  if (Math.abs(O.x - tx) > 10) F.face = sgn(O.x - tx);
}

Object.assign(CHAR_DEFS.peri.poses, cmtPoses({
  // ---------- etapas 2 ----------
  cmtStep2: { hip: [30, -60], ln: 34, hd: -16, hF: [-30, 10], hB: [58, -8], fF: [74, 0], fB: [-36, -8], glow: 0.5 },
  cmtScratch2: { hip: [18, -44], ln: 46, hd: -16, hF: [-20, 30], hB: [40, 46], fF: [66, 0], fB: [-46, 0], glow: 0.3 },
  cmtUp2: { hip: [0, -92], ln: -12, hd: -18, hF: [48, -40], hB: [-30, -8], fF: [22, -40], fB: [-14, -20], glow: 0.6 },
  cmtLoop2: { hip: [16, -68], ln: 22, hd: -10, hF: [-24, 14], hB: [58, -12], fF: [52, 0], fB: [-36, -4], glow: 0.5 },
  cmtKick2: { hip: [4, -84], ln: -24, hd: 0, hF: [20, 4], hB: [-36, -6], fF: [24, 0], fB: [90, -56], glow: 0.4 },
  cmtFly2: { hip: [10, -96], ln: -28, hd: 6, hF: [-4, 14], hB: [-36, -2], fF: [94, -62], fB: [36, -40], glow: 0.4 },
  cmtScoopW: { hip: [-6, -58], ln: 22, hd: -6, hF: [34, 22], hB: [-20, 18], fF: [34, 0], fB: [-44, 0] },
  cmtScoop: { hip: [2, -70], ln: -14, hd: -6, hF: [10, 18], hB: [-36, 4], fF: [90, -34], fB: [-24, 0], glow: 0.4 },
  cmtAirUp: { hip: [0, -92], ln: -28, hd: -12, hF: [10, -20], hB: [-30, 10], fF: [62, -86], fB: [-8, -20], glow: 0.4 },
  cmtHeel2: { hip: [6, -88], ln: 26, hd: 10, hF: [14, 12], hB: [-14, 18], fF: [24, 0], fB: [-100, -80], glow: 0.5 },
  // ---------- combos ----------
  // passagem: quase deitado, olhando por cima do ombro (a cauda bate atrás)
  cmtPassLook: { hip: [6, -52], ln: 52, hd: 20, hF: [-26, 30], hB: [-46, 6], fF: [44, 0], fB: [-56, -10], glow: 0.8 },
  // deitado de lado, a mão no chão de eixo, as pernas varrendo
  cmtLowSpin: { hip: [0, -34], ln: 70, hd: -8, hF: [36, 54], hB: [-30, 10], fF: [-60, -20], fB: [-76, -6], glow: 0.6 },
  cmtLowSpinB: { hip: [0, -34], ln: 70, hd: -8, hF: [36, 54], hB: [-30, 10], fF: [70, -12], fB: [-40, -26], glow: 0.6 },
  // carregando o oponente para o alto
  cmtCarry: { hip: [0, -90], ln: 20, hd: -16, hF: [54, -18], hB: [40, -6], fF: [10, -40], fB: [-26, -24], glow: 0.7 },
  // cauda de íons de costas (meia volta sob turn 1)
  cmtTailBeat: { hip: [4, -82], ln: -20, hd: 8, hF: [-36, -14], hB: [-30, 24], fF: [30, 0], fB: [-44, 0], glow: 0.9 },
  // a captura: a mão pega o braço dele, o corpo deita para trás para girar
  cmtGrab: { hip: [6, -76], ln: 10, hd: -8, hF: [58, -16], hB: [-26, 10], fF: [46, 0], fB: [-40, 0], glow: 0.6 },
  cmtSwing: { hip: [-8, -80], ln: -26, hd: 10, hF: [56, -24], hB: [52, -16], fF: [40, -20], fB: [-30, 0], glow: 0.8 },
  cmtHurl: { hip: [20, -66], ln: 30, hd: -12, hF: [60, -8], hB: [56, 4], fF: [66, 0], fB: [-44, 0], glow: 1 },
  // pisão do alto (as lascas já caíram)
  cmtHighStomp: { hip: [0, -92], ln: 10, hd: 6, hF: [30, -40], hB: [-24, -36], fF: [30, -4], fB: [-14, -44], glow: 1 },
}));

Object.assign(MOVES.peri, {
  // ================= leve → =================
  LF2: {
    name: 'Segunda Passagem', s: 6, a: 3, r: 15,
    anim: [[0, 'cmtStep'], [2, { p: 'cmtStepW', hF: [24, -6], hB: [-4, 14], gh: 0.3 }, 'o'], [6, { p: 'cmtStep2', gh: 0.8 }, 'snap'], [9, { p: 'cmtStep2', gh: 0.3 }], [16, { p: 'cmtStepEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 660], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 3, seg: CMT_ELB, pad: 20, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'cmtChip', sfx: 'cmtTap' }],
    ev: [[2, 'cmtRunStart'], [6, 'cmtArcFx']],
  },
  // rasante: atravessa três vezes, ida, volta e ida; depois de cada passagem a cauda de poeira bate nele
  LCF: {
    name: 'Rasante', s: 3, a: 25, r: 26, multi: true,
    anim: [
      [0, 'cmtStep2'], [1, { p: 'cmtSkimW', gh: 0.4 }, 'o'], [3, { p: 'cmtSkim', gh: 1 }, 'snap'], [5, { p: 'cmtPassLook', gh: 0.8 }, 'sine'], [8, { p: 'cmtBrake', gh: 0.3 }, 'o'],
      [10, { p: 'cmtSkim', gh: 1 }, 'snap'], [14, { p: 'cmtPassLook', gh: 0.8 }, 'sine'], [17, { p: 'cmtBrake', gh: 0.3 }, 'o'],
      [19, { p: 'cmtSkim', gh: 1 }, 'snap'], [23, { p: 'cmtPassLook', gh: 1, glow: 1 }, 'sine'], [27, { p: 'cmtBrake', gh: 0.4 }, 'o'], [36, { p: 'cmtBrake', hip: [-20, -56], gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    hits: [
      { f: 5, n: 3, box: [-170, -160, 190, 160], dmg: 24, stun: 28, bstun: 10, kb: [-60, 0], stop: 4, h: 'mid', fx: 'cmtDust', sfx: 'cmtPass' },
      { f: 14, n: 3, box: [-170, -160, 190, 160], dmg: 26, stun: 28, bstun: 10, kb: [-60, 0], stop: 4, h: 'mid', fx: 'cmtDust', sfx: 'cmtPass' },
      { f: 23, n: 4, box: [-180, -170, 200, 170], dmg: 70, stun: 36, bstun: 16, kb: [-960, -300], akb: [-960, -320], wb: true, stop: 10, h: 'mid', fx: 'cmtDust', sfx: 'cmtPass', big: 2 },
    ],
    noPush: [1, 27],
    ev: [[1, 'cmtSkimFx'], [5, 'cmtPassFx'], [10, 'cmtSkimFx'], [14, 'cmtPassFx'], [19, 'cmtSkimFx'], [23, 'cmtPassFx'], [27, 'cmtSkidFx']],
    script(M, F, O, f) {
      cmtPass(M, F, O, f, 1, 7, 120);
      if (f === 8 || f === 9) cmtFaceO(F, O);
      cmtPass(M, F, O, f, 10, 16, 120);
      if (f === 17 || f === 18) cmtFaceO(F, O);
      cmtPass(M, F, O, f, 19, 26, 130);
      cmtPin(M, F, O, f, 6, 22, 'hitMid');
    },
    cancel: ['X'], cw: [27, 46],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Outro Risco', s: 6, a: 3, r: 15,
    anim: [[0, 'cmtScratch'], [3, { p: 'cmtScratchW', gh: 0.3 }, 'o'], [6, { p: 'cmtScratch2', gh: 0.8 }, 'snap'], [9, 'cmtScratch2'], [16, { p: 'cmtScratchW', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 3, seg: CMT_ELB, pad: 22, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'cmtDust', sfx: 'cmtDust' }],
    ev: [[6, 'cmtSweepFx']],
  },
  // poeira baixa: deitado de lado, a mão no chão de eixo, dá a volta nos pés dele (ida e volta) e sobe na cabeçada
  LCD: {
    name: 'Poeira Baixa', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'cmtScratch2'], [1, { p: 'cmtSweepW', gh: 0.3 }, 'o'], [3, { p: 'cmtLowSpin', gh: 0.9 }, 'snap'], [6, { p: 'cmtLowSpinB', gh: 0.7 }, 'sine'], [9, { p: 'cmtSweepW', gh: 0.3 }, 'o'],
      [11, { p: 'cmtLowSpin', gh: 0.9 }, 'snap'], [14, { p: 'cmtLowSpinB', gh: 0.7 }, 'sine'], [18, { p: 'cmtCrouch', gh: 0.3 }, 'o'], [21, { p: 'cmtHeadW', gh: 0.5 }, 'o'],
      [24, { p: 'cmtHead', gh: 1 }, 'snap'], [29, 'cmtHead'], [38, { p: 'cmtHeadEnd', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 4, n: 3, box: [-80, -80, 170, 80], dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'cmtDust', sfx: 'cmtDust' },
      { f: 14, n: 3, box: [-80, -80, 170, 80], dmg: 24, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'cmtDust', sfx: 'cmtDust' },
      { f: 24, n: 4, seg: [CMT_HEAD, CMT_HAND], pad: 30, dmg: 66, stun: 36, bstun: 16, kb: [840, -360], akb: [840, -380], wb: true, stop: 10, h: 'mid', fx: 'cmtIce', sfx: 'cmtIce', big: 2 },
    ],
    noPush: [1, 22],
    ev: [[1, 'cmtSweepFx'], [11, 'cmtSweepFx'], [21, 'cmtGlowFx'], [24, 'cmtHeadFx']],
    script(M, F, O, f) {
      cmtPass(M, F, O, f, 1, 8, 90);
      if (f === 9 || f === 10) cmtFaceO(F, O);
      cmtPass(M, F, O, f, 11, 18, 64);
      if (f >= 19 && f <= 20) cmtFaceO(F, O);
      if (f >= 21 && f <= 24) F.vx = F.face * 240;
      cmtPin(M, F, O, f, 5, 23, 'hitLow');
    },
    cancel: ['X'], cw: [25, 44],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Mão que Persegue', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'cmtArcTop'], [2, { p: 'cmtCrouch', gh: 0.2 }, 'o'], [4, { p: 'cmtTuck', gh: 0.6 }, 'o'], [7, { p: 'cmtUp2', gh: 0.8 }, 'snap'], [11, { p: 'cmtUp2', gh: 0.3 }], [20, { p: 'cmtFall', gh: 0 }, 'sine'], [30, 'cmtFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -800, 440);
      if (f >= 3 && f <= 10) chaseTo(F, O, 60, 520);
    },
    hits: [{ f: 7, n: 4, seg: CMT_HAND, pad: 26, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'cmtChip', sfx: 'cmtTap' }],
    ev: [[3, 'cmtFloorTouch']],
  },
  // subida ao afélio: leva o oponente numa meia elipse até o alto, para com ele um instante e desce junto
  LCU: {
    name: 'Subida ao Afélio', s: 3, a: 24, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'cmtUp2'], [1, { p: 'cmtAirJabW', gh: 0.3 }, 'o'], [3, { p: 'cmtAirJab', gh: 0.8 }, 'snap'], [6, { p: 'cmtCarry', gh: 0.6 }, 'o'], [12, { p: 'cmtApex', gh: 0.3 }, 'sine'],
      [15, { p: 'cmtVaultHit', gh: 0.9 }, 'snap'], [17, { p: 'cmtApex', gh: 0.3 }, 'o'], [19, { p: 'cmtAirJab', gh: 0.9 }, 'snap'], [22, { p: 'cmtCoreW', gh: 0.5 }, 'o'],
      [26, { p: 'cmtDive', rot: 50, gh: 1, glow: 1 }, 'snap'], [32, { p: 'cmtDive', rot: 30, gh: 0.4 }], [40, { p: 'cmtFall', gh: 0 }, 'sine'], [51, 'cmtFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: CMT_HAND, pad: 30, dmg: 20, stun: 30, kb: [20, -300], akb: [20, -300], stop: 3, h: 'mid', fx: 'cmtChip', sfx: 'cmtTap' },
      { f: 15, n: 3, box: [-20, -170, 160, 200], dmg: 22, stun: 30, kb: [0, 0], akb: [0, -10], stop: 5, h: 'mid', fx: 'cmtIce', sfx: 'cmtApex' },
      { f: 19, n: 3, box: [-20, -170, 160, 200], dmg: 22, stun: 30, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'cmtChip', sfx: 'cmtTap' },
      { f: 26, n: 4, box: [-40, -120, 200, 240], dmg: 64, stun: 36, kb: [120, 950], akb: [120, 1100], gb: true, stop: 10, h: 'high', fx: 'cmtIce', sfx: 'cmtImpact', big: 2 },
    ],
    ev: [[3, 'cmtChipFx'], [6, 'cmtTailUpFx'], [13, 'cmtAphFx'], [26, 'cmtCometFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 60, 520);
      if (!cmtCanHold(F, O)) return;
      if (f === 4) { F.cmtU0 = [F.x, F.y]; F.cmtU1 = [clamp(F.x + F.face * 30, -cmtLim(), cmtLim()), Math.min(F.y - 140, -400)]; }
      const U0 = F.cmtU0, U1 = F.cmtU1;
      if (!U0) return;
      if (f >= 4 && f <= 13) {
        const u = (f - 3) / 10;
        cmtGoTo(F, lerp(U0[0], U1[0], u) - F.face * Math.sin(Math.PI * u) * 70, lerp(U0[1], U1[1], (1 - Math.cos(Math.PI * u)) / 2));
      } else if (f >= 14 && f <= 21) cmtGoTo(F, U1[0], U1[1] + (f - 14) * 2);
      else if (f >= 22 && f <= 30) {
        const u = (f - 21) / 9;
        cmtGoTo(F, U1[0] + F.face * 30 * u, lerp(U1[1] + 16, 0, Ease.i2(u)));
      }
      if (f >= 4 && f <= 25) cmtHoldAt(O, F.x + F.face * 66, Math.min(-2, F.y + (f >= 22 ? 40 : -30)), 0.5, 'airHit');
    },
    cancel: ['X'], cw: [27, 44],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Volta de Retorno', s: 8, a: 4, r: 17,
    anim: [[0, 'cmtLoopBack'], [3, { p: 'cmtLoopW', gh: 0.2 }, 'o'], [8, { p: 'cmtLoop2', gh: 0.8 }, 'snap'], [11, { p: 'cmtLoop2', gh: 0.3 }], [17, { p: 'cmtLoopBack', gh: 0.2 }, 'o'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 560], [8, 160], [10, 0], [14, -120], [18, 0]],
    hits: [{ f: 8, n: 4, seg: CMT_ELB, pad: 22, dmg: 28, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'cmtChip', sfx: 'cmtTap' }],
    ev: [[3, 'cmtArcFx']],
  },
  // meia órbita: meia volta por cima, fica nas costas dele e a cauda de íons fura de lá
  LCB: {
    name: 'Meia Órbita', s: 3, a: 31, r: 24, multi: true,
    anim: [
      [0, 'cmtLoop2'], [1, { p: 'cmtJabW', gh: 0.2 }, 'o'], [3, { p: 'cmtJab', gh: 0.8 }, 'snap'], [5, { p: 'cmtCrouch', gh: 0.3 }, 'o'],
      [8, { p: 'cmtVault', rot: 70, gh: 0.6 }, 'o'], [12, { p: 'cmtVaultHit', rot: 150, gh: 1 }, 'sine'], [15, { p: 'cmtVault', rot: 80 }, 'sine'], [18, { p: 'cmtLand', rot: 0, sq: 0.9 }, 'o'],
      [20, { p: 'cmtElbowW', gh: 0.2 }, 'o'], [22, { p: 'cmtElbow', gh: 0.8 }, 'snap'], [25, { p: 'cmtIonW', turn: 0, gh: 0.3 }, 'o'], [29, { p: 'cmtIon', turn: 0.6, gh: 0.6 }, 'sine'],
      [31, { p: 'cmtTailBeat', turn: 1, gh: 1 }, 'snap'], [36, { p: 'cmtTailBeat', turn: 1 }], [44, { p: 'cmtIonEnd', turn: 2, gh: 0 }, 'o'], [58, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: CMT_HAND, pad: 24, dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'cmtChip', sfx: 'cmtTap' },
      { f: 11, n: 3, box: [-70, -30, 140, 200], dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'high', fx: 'cmtIce', sfx: 'cmtIce' },
      { f: 22, n: 3, seg: CMT_ELB, pad: 26, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'cmtChip', sfx: 'cmtTap' },
      { f: 31, n: 4, box: [10, -150, 300, 80], dmg: 64, stun: 36, bstun: 16, kb: [940, -260], akb: [940, -280], wb: true, stop: 10, h: 'mid', fx: 'cmtIon', sfx: 'cmtIon', big: 2 },
    ],
    noPush: [5, 30],
    ev: [[3, 'cmtChipFx'], [5, 'cmtFloorTouch'], [11, 'cmtHeadFx'], [25, 'cmtIonCharge'], [31, 'cmtIonFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 560);
      if (!cmtCanHold(F, O)) return;
      cmtPin(M, F, O, f, 4, 30, 'hitMid');
      cmtArc(M, F, O, f, 6, 18, 0, Math.PI, 76, 200, 'io');
      if (f >= 19 && f <= 21) { cmtFaceO(F, O); F.vx = F.face * 120; }
      if (f >= 26 && f <= 29) F.vx = -F.face * 140;
    },
    cancel: ['X'], cw: [35, 52],
  },

  // ================= chute parado =================
  K2: {
    name: 'Segundo Tangente', s: 7, a: 4, r: 17,
    anim: [[0, 'cmtKick'], [3, { p: 'cmtKickW', fB: [20, -40], fF: [30, 0] }, 'o'], [7, { p: 'cmtKick2', gh: 0.7 }, 'snap'], [11, { p: 'cmtKick2', gh: 0.3 }], [18, { p: 'cmtKickW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: CMT_HEEL_HIP, pad: 22, dmg: 40, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'cmtKick', sfx: 'cmtWhoosh' }],
    ev: [[7, 'cmtFootArc']],
  },
  // cauda dupla: cinco chutes girando numa roda em volta dele — sobe pela frente até quase em cima da cabeça e desce de
  // volta; entre um chute e outro, as caudas (poeira e íons) passam batendo
  KC: {
    name: 'Cauda Dupla', s: 3, a: 32, r: 22, multi: true,
    anim: [
      [0, 'cmtKick2'], [1, { p: 'cmtKickW', turn: 0, gh: 0.2 }, 'o'], [3, { p: 'cmtKick', turn: 0, gh: 0.8 }, 'snap'], [5, { p: 'cmtWhip', turn: 0.6, rot: -20, gh: 0.6 }, 'o'], [7, { p: 'cmtTailBeat', turn: 1, rot: -40, gh: 0.8 }, 'snap'],
      [10, { p: 'cmtAirKick', turn: 1, rot: 30, gh: 0.8 }, 'snap'], [12, { p: 'cmtHeelW', turn: 1.4, rot: 50 }, 'o'], [14, { p: 'cmtTailBeat', turn: 2, rot: 70, gh: 0.8 }, 'snap'],
      [17, { p: 'cmtAirKick', turn: 2, rot: 60, gh: 0.8 }, 'snap'], [19, { p: 'cmtHeelW', turn: 2.5, rot: 40 }, 'o'], [21, { p: 'cmtHeel2', turn: 3, rot: 20, gh: 0.8 }, 'snap'], [24, { p: 'cmtKickW', turn: 3.6, rot: 0, gh: 0.2 }, 'o'],
      [28, { p: 'cmtKickW', turn: 4, hip: [-10, -86], gh: 0.4 }, 'o'], [31, { p: 'cmtKick', turn: 4, gh: 1, glow: 1 }, 'snap'], [36, { p: 'cmtKick', turn: 4 }], [44, { p: 'cmtKickEnd', turn: 4, gh: 0 }, 'o'], [57, { p: 'ready', turn: 4 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: CMT_LEG, pad: 24, dmg: 18, stun: 24, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'cmtKick', sfx: 'cmtWhoosh' },
      { f: 7, n: 2, box: [-40, -140, 200, 300], dmg: 12, stun: 24, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'cmtDust', sfx: 'cmtDust' },
      { f: 10, n: 2, box: [-40, -100, 200, 280], dmg: 18, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'cmtKick', sfx: 'cmtWhoosh' },
      { f: 14, n: 2, box: [-40, -100, 200, 280], dmg: 12, stun: 24, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'cmtIon', sfx: 'cmtIon' },
      { f: 17, n: 2, box: [-40, -100, 200, 280], dmg: 18, stun: 26, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'cmtKick', sfx: 'cmtWhoosh' },
      { f: 21, n: 2, box: [-40, -140, 200, 300], dmg: 18, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'cmtKick', sfx: 'cmtWhoosh' },
      { f: 31, n: 4, seg: CMT_LEG_HIP, pad: 28, dmg: 54, stun: 36, bstun: 16, kb: [900, -380], akb: [900, -400], wb: true, stop: 10, h: 'mid', fx: 'cmtKick', sfx: 'cmtImpact', big: 2 },
    ],
    noPush: [4, 30],
    ev: [[3, 'cmtFootArc'], [7, 'cmtTailWhip'], [14, 'cmtIonFx'], [21, 'cmtFootArc'], [31, 'cmtFootArc']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!cmtCanHold(F, O)) return;
      cmtPin(M, F, O, f, 4, 30, 'hitMid');
      // a roda: da frente (0) até quase em cima (1,25 rad) e de volta, sempre virado para ele
      cmtArc(M, F, O, f, 5, 15, 0, 1.25, 92, 180, 'io');
      cmtArc(M, F, O, f, 16, 28, 1.25, 0, 92, 180, 'io');
      if (f >= 29 && f <= 32) F.vx = F.face * 300;
    },
    cancel: ['X'], cw: [35, 50],
  },

  // ================= chute → =================
  KF2: {
    name: 'Voadora de Volta', s: 7, a: 5, r: 18,
    anim: [[0, 'cmtSlide'], [3, { p: 'cmtSlideW', gh: 0.3 }, 'o'], [7, { p: 'cmtFly2', gh: 0.8 }, 'snap'], [12, { p: 'cmtFly2', gh: 0.3 }], [19, { p: 'cmtLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 780], [10, 520], [14, 0]],
    impulse: [[4, -420]],
    hits: [{ f: 7, n: 5, seg: [CMT_LEG, CMT_HEEL], pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'mid', fx: 'cmtKick', sfx: 'cmtWhoosh' }],
    ev: [[3, 'cmtRunStart'], [7, 'cmtFootArc']],
  },
  // elipse longa: empurra, sobe num arco alto por cima dele (sai do quadro pelo alto) e volta correndo pelas costas
  KCF: {
    name: 'Elipse Longa', s: 3, a: 31, r: 24, multi: true,
    anim: [
      [0, 'cmtFly2'], [1, { p: 'cmtSlideW', gh: 0.3 }, 'o'], [3, { p: 'cmtSlide', gh: 0.8 }, 'snap'], [6, { p: 'cmtCrouch', gh: 0.3 }, 'o'],
      [9, { p: 'cmtDive', rot: -40, gh: 1, glow: 1 }, 'o'], [13, { p: 'cmtVaultHit', rot: 150, gh: 1 }, 'sine'], [17, { p: 'cmtDive', rot: 160, gh: 0.8 }, 'sine'], [21, { p: 'cmtBrake', rot: 0, sq: 0.9, gh: 0.3 }, 'o'],
      [23, { p: 'cmtShoulderW', gh: 0.3 }, 'o'], [25, { p: 'cmtShoulder', gh: 0.9 }, 'snap'], [28, { p: 'cmtSlideW', gh: 0.4 }, 'o'], [31, { p: 'cmtFly2', gh: 1, glow: 1 }, 'snap'], [37, { p: 'cmtFly2', gh: 0.4 }], [45, { p: 'cmtLand', gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: CMT_LEG_HIP, pad: 26, dmg: 22, stun: 30, bstun: 10, kb: [60, 0], stop: 4, h: 'mid', fx: 'cmtKick', sfx: 'cmtWhoosh' },
      { f: 12, n: 3, box: [-80, -10, 160, 330], dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'high', fx: 'cmtIce', sfx: 'cmtIce' },
      { f: 25, n: 3, seg: CMT_SHOULDER, pad: 28, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'cmtDust', sfx: 'cmtPass' },
      { f: 31, n: 4, seg: [CMT_LEG, CMT_HEEL], pad: 30, dmg: 68, stun: 36, bstun: 16, kb: [1000, -260], akb: [1000, -280], wb: true, stop: 10, h: 'mid', fx: 'cmtKick', sfx: 'cmtImpact', big: 2 },
    ],
    noPush: [5, 30],
    ev: [[3, 'cmtFootArc'], [6, 'cmtFloorTouch'], [9, 'cmtCometFx'], [12, 'cmtThrowFx'], [21, 'cmtSkidFx'], [25, 'cmtPassFx'], [31, 'cmtFootArc']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 620);
      if (!cmtCanHold(F, O)) return;
      cmtPin(M, F, O, f, 4, 30, 'hitMid');
      cmtArc(M, F, O, f, 7, 20, 0, Math.PI, 150, 330, 'io');
      if (f === 21 || f === 22) { cmtFaceO(F, O); F.vx = 0; }
      if (f >= 23 && f <= 25) F.vx = F.face * 420;
      if (f >= 29 && f <= 32) F.vx = F.face * 520;
    },
    cancel: ['X'], cw: [35, 52],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Canela que Ergue', s: 5, a: 4, r: 17,
    anim: [[0, 'cmtSweep'], [2, { p: 'cmtScoopW', gh: 0.2 }, 'o'], [5, { p: 'cmtScoop', gh: 0.8 }, 'snap'], [9, { p: 'cmtScoop', gh: 0.3 }], [16, { p: 'cmtScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: CMT_LEG, pad: 24, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'cmtKick', sfx: 'cmtDust' }],
    ev: [[5, 'cmtFootArc']],
  },
  // chuva de lascas: a rasteira segura, as lascas do núcleo caem uma a uma em cima dele e ele pisa por último
  KCD: {
    name: 'Chuva de Lascas', s: 3, a: 31, r: 24, multi: true,
    anim: [
      [0, 'cmtScoop'], [1, { p: 'cmtSweepW', gh: 0.3 }, 'o'], [3, { p: 'cmtSweep', gh: 0.8 }, 'snap'], [6, { p: 'cmtSweepW', gh: 0.2 }, 'o'],
      [9, { p: 'cmtThrowW', gh: 0.4, glow: 1 }, 'o'], [11, { p: 'cmtThrow', gh: 0.6 }, 'snap'], [14, { p: 'cmtThrowW', glow: 1 }, 'o'], [16, { p: 'cmtThrow', gh: 0.6 }, 'snap'],
      [19, { p: 'cmtThrowW', glow: 1 }, 'o'], [21, { p: 'cmtThrow', gh: 0.6 }, 'snap'], [24, { p: 'cmtImpactW', gh: 0.4 }, 'o'], [27, { p: 'cmtHighStomp', gh: 0.8 }, 'o'],
      [31, { p: 'cmtImpact', gh: 1, sq: 0.86 }, 'snap'], [36, { p: 'cmtImpact', gh: 0.3, sq: 1 }, 'o'], [44, 'cmtLand', 'o'], [58, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -220, 160, 220], dmg: 22, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -200], stop: 4, h: 'low', fx: 'cmtDust', sfx: 'cmtDust' },
      { f: 11, n: 2, box: [10, -300, 170, 300], dmg: 20, stun: 30, bstun: 9, kb: [0, 0], akb: [0, -40], stop: 3, h: 'high', fx: 'cmtIce', sfx: 'cmtIce' },
      { f: 16, n: 2, box: [10, -300, 170, 300], dmg: 20, stun: 30, bstun: 9, kb: [0, 0], akb: [0, -40], stop: 3, h: 'high', fx: 'cmtIce', sfx: 'cmtIce' },
      { f: 21, n: 2, box: [10, -300, 170, 300], dmg: 20, stun: 30, bstun: 9, kb: [0, 0], akb: [0, -40], stop: 3, h: 'high', fx: 'cmtIce', sfx: 'cmtIce' },
      { f: 31, n: 4, box: [-40, -150, 170, 190], dmg: 58, stun: 36, bstun: 16, kb: [80, 950], akb: [80, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'cmtIce', sfx: 'cmtImpact', big: 2 },
    ],
    ev: [[3, 'cmtSweepFx'], [8, 'cmtChipRain'], [27, 'cmtGlowFx'], [31, 'cmtCraterFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 620);
      if (!cmtCanHold(F, O)) return;
      if (f >= 4 && f <= 30) cmtHoldAt(O, O.x, -46, 0.3, 'hitHigh');
      if (f === 24) { F.cmtPx0 = F.x; F.cmtPx1 = clamp(O.x - F.face * 30, -cmtLim(), cmtLim()); }
      if (f >= 24 && f <= 31 && F.cmtPx0 !== undefined) {
        const u = (f - 23) / 8;
        cmtGoTo(F, lerp(F.cmtPx0, F.cmtPx1, Ease.sine(u)), -Math.sin(Math.PI * u) * 150);
        F.noPush = 1;
      }
      if (f === 32) { F.vx = 0; F.noPush = 0; }
    },
    cancel: ['X'], cw: [35, 52],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Subida em Arco', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'cmtKneeTop'], [2, { p: 'cmtTuck', gh: 0.3 }, 'o'], [6, { p: 'cmtAirUp', gh: 0.8 }, 'snap'], [10, { p: 'cmtAirUp', gh: 0.3 }], [18, { p: 'cmtFall', gh: 0 }, 'o'], [28, 'cmtFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: CMT_LEG, pad: 24, dmg: 38, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'cmtKick', sfx: 'cmtWhoosh' }],
    ev: [[2, 'cmtTailUpFx']],
  },
  // estilingue: segura o oponente no ar e dá uma volta inteira em volta dele, cada vez mais rápido; solta a voadora no
  // periélio, de volta ao lado de onde saiu
  KCU: {
    name: 'Estilingue', s: 3, a: 25, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'cmtAirUp'], [1, { p: 'cmtTuck', gh: 0.3 }, 'o'], [3, { p: 'cmtKnee', gh: 0.8 }, 'snap'], [6, { p: 'cmtOrbit', gh: 0.6 }, 'o'], [10, { p: 'cmtVaultHit', rot: 120, gh: 1 }, 'snap'],
      [13, { p: 'cmtOrbit', rot: 200, gh: 0.8 }, 'l'], [16, { p: 'cmtAirKick', rot: 300, gh: 1 }, 'snap'], [19, { p: 'cmtOrbit', rot: 340, gh: 1 }, 'l'], [22, { p: 'cmtAirKickW', rot: 360, gh: 1 }, 'o'],
      [25, { p: 'cmtFly2', rot: 360, gh: 1, glow: 1 }, 'snap'], [31, { p: 'cmtFly2', rot: 360, gh: 0.4 }], [40, { p: 'cmtFall', rot: 360, gh: 0 }, 'sine'], [52, { p: 'cmtFall', rot: 360 }],
    ],
    hits: [
      { f: 3, n: 3, seg: CMT_LEG_HIP, pad: 30, dmg: 22, stun: 30, kb: [20, -300], akb: [20, -300], stop: 4, h: 'mid', fx: 'cmtKick', sfx: 'cmtWhoosh' },
      { f: 10, n: 2, box: [-160, -240, 320, 320], dmg: 20, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'cmtIce', sfx: 'cmtPass' },
      { f: 16, n: 2, box: [-160, -240, 320, 320], dmg: 22, stun: 30, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'cmtKick', sfx: 'cmtPass' },
      { f: 25, n: 4, box: [-20, -200, 220, 240], dmg: 66, stun: 36, kb: [940, -220], akb: [940, -240], wb: true, stop: 10, h: 'mid', fx: 'cmtKick', sfx: 'cmtImpact', big: 2 },
    ],
    ev: [[3, 'cmtFootArc'], [6, 'cmtOrbitCall'], [10, 'cmtPassFx'], [16, 'cmtPassFx'], [25, 'cmtCometFx']],
    script(M, F, O, f) {
      if (!cmtCanHold(F, O)) return;
      if (f === 4) { F.cmtCx = O.x; F.cmtCy = Math.min(O.y, -250); }
      if (f >= 4 && f <= 26) cmtHoldAt(O, F.cmtCx, F.cmtCy, 0.5, 'airHit');
      cmtLoopAir(M, F, O, f, 5, 23, F.cmtCx, F.cmtCy + 50, 140);
      if (f === 24 || f === 25) { cmtFaceO(F, O); F.vx = F.face * 420; F.vy = -60; }
    },
    cancel: ['X'], cw: [27, 44],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Calcanhar de Volta', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'cmtHeelW', turn: 2.5 }, 'i2'], [8, { p: 'cmtHeel2', turn: 3, gh: 0.7 }, 'snap'], [12, { p: 'cmtHeel2', turn: 3.1, gh: 0.3 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 640], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: [CMT_LEG, CMT_HEEL], pad: 26, dmg: 36, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'cmtKick', sfx: 'cmtWhoosh' }],
    ev: [[8, 'cmtFootArc']],
  },
  // captura: chute, agarra o braço dele e os dois giram um em volta do outro; quem sai voando é o oponente, do outro lado
  KCB: {
    name: 'Captura', s: 3, a: 31, r: 26, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [1, { p: 'cmtKickW', gh: 0.2 }, 'o'], [3, { p: 'cmtKick', gh: 0.8 }, 'snap'], [6, { p: 'cmtGrab', gh: 0.4 }, 'o'], [8, { p: 'cmtGrab', gh: 0.9 }, 'snap'],
      [11, { p: 'cmtSwing', gh: 0.7 }, 'sine'], [15, { p: 'cmtSwing', hip: [-12, -84], gh: 1 }, 'sine'], [17, { p: 'cmtKnee', gh: 0.9 }, 'snap'], [20, { p: 'cmtSwing', gh: 0.7 }, 'sine'],
      [25, { p: 'cmtGrab', gh: 0.4 }, 'o'], [28, { p: 'cmtImpactW', hF: [10, -10], hB: [6, 0], gh: 0.4 }, 'o'], [31, { p: 'cmtHurl', gh: 1 }, 'snap'], [36, 'cmtHurl'], [46, { p: 'cmtStepEnd', gh: 0 }, 'o'], [60, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: CMT_LEG, pad: 24, dmg: 24, stun: 32, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'cmtKick', sfx: 'cmtWhoosh' },
      { f: 8, n: 3, seg: CMT_HAND, pad: 26, dmg: 16, stun: 34, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'cmtChip', sfx: 'cmtTap' },
      { f: 17, n: 3, box: [-40, -170, 180, 200], dmg: 20, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'cmtKick', sfx: 'cmtWhoosh' },
      { f: 31, n: 4, box: [-20, -200, 200, 220], dmg: 70, stun: 36, bstun: 16, kb: [1020, -300], akb: [1020, -320], wb: true, stop: 10, h: 'mid', fx: 'cmtIce', sfx: 'cmtImpact', big: 2 },
    ],
    noPush: [6, 30],
    ev: [[3, 'cmtFootArc'], [8, 'cmtChipFx'], [10, 'cmtOrbitCall'], [31, 'cmtSlingFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!cmtCanHold(F, O)) return;
      if (f >= 4 && f <= 8) cmtPin(M, F, O, f, 4, 8, 'hitMid');
      if (f === 9) {
        const lim = cmtLim(), d = clamp(Math.abs(O.x - F.x) / 2, 56, 80);
        F.cmtCx = clamp((F.x + O.x) / 2, -lim + d, lim - d); F.cmtCd = d; F.cmtCs = sgn(F.x - O.x) || -F.face;
      }
      if (f >= 9 && f <= 26 && F.cmtCs) {
        // meia volta dos dois em volta do ponto do meio: ele vai para o lugar do oponente e o oponente para o dele
        const u = Ease.io((f - 8) / 18), a = Math.PI * u, c = Math.cos(a), h = Math.sin(a) * 70;
        cmtGoTo(F, F.cmtCx + F.cmtCs * c * F.cmtCd, -h * 0.4);
        F.noPush = 1;
        cmtHoldAt(O, F.cmtCx - F.cmtCs * c * F.cmtCd, -10 - h, 0.6, 'airHit');
        if (Math.abs(O.x - F.x) > 10) cmtFaceO(F, O);
      }
      if (f >= 27 && f <= 30) { cmtFaceO(F, O); cmtHoldAt(O, F.x + F.face * 70, -40, 0.5, 'airHit'); }
    },
    cancel: ['X'], cw: [35, 54],
  },
});
