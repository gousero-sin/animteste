// Mestre das Horas — sequências de leve e de chute por direção (etapa 2 e combo fluido de cada direção).
// Cada combo fluido é uma hora própria do relógio e usa o Passado Guardado de um jeito:
// Leve: → Três em Ponto, três estocadas andando; o eco da primeira entra junto da terceira e a última
// arremessa. ↓ Seis em Ponto, duas varridas nas canelas, a subida e o ponteiro cravado de cima, com o
// eco no ar. ↑ Corda do Meio-Dia, sobe cortando em volta do oponente e crava de cima para baixo.
// ← Volta do Ponteiro: dois cortes, a mão aberta REBOBINA o oponente para as costas dele e ele ceifa do
// outro lado. Chute: parado Tique-Taque, o ritmo seco de quatro chutes com uma pausa e o eco no lugar
// dela. → Segundo Perdido: chuta, empurra, REBOBINA o oponente de volta para o próprio pé e a voadora
// arremessa. ↓ Pêndulo, pendurado no ponteiro cravado, as pernas balançam e o calcanhar desce.
// ↑ Corda do Relógio, tesoura subindo e o chute duplo que lança. ← Hora Trocada, um salto de quadro
// atravessa o oponente; o coice sai sem olhar, o eco bate do lado antigo e o chute final o manda embora.
'use strict';

Object.assign(CHAR_DEFS.chrono.poses, chPoses({
  // ar: o ponteiro alto e os cortes em volta
  chAirUp: { hip: [0, -88], ln: -6, hd: -12, hF: [36, -38], hB: [-18, 6], fF: [24, -40], fB: [-12, -18], sa: -72, sg: 58, glow: 0.3 },
  chAirArcA: { hip: [0, -88], ln: -10, hd: -10, hF: [50, -24], hB: [-22, 4], fF: [26, -30], fB: [-16, -16], sa: -30, sg: 58, glow: 0.7 },
  chAirArcB: { hip: [0, -90], ln: 10, hd: -4, hF: [54, 2], hB: [-22, -4], fF: [30, -24], fB: [-22, -20], sa: 32, sg: 58, glow: 0.7 },
  chAirArcW: { hip: [0, -92], ln: -18, hd: -8, hF: [-6, -52], fF: [20, -36], fB: [-18, -18], sa: -146, sg: 58, sb: 18, sbw: 1, glow: 1 },
  // pegar de volta: gira o corpo com o contrapeso à frente e puxa
  chHook: { hip: [10, -76], ln: 12, hd: -4, hF: [56, -8], fF: [50, 0], fB: [-44, 0], sa: 8, sg: 96, sb: 40, sbw: 1, glow: 0.5 },
  chPull: { hip: [-12, -76], ln: -8, hd: 4, hF: [22, 6], hB: [40, -24], fF: [36, 0], fB: [-46, 0], sa: -60, sg: 96, glow: 0.8 },
  // a mão aberta rebobina
  chRewPalm: { hip: [-8, -80], ln: -6, hd: 2, hF: [22, 10], hB: [58, -16], fF: [34, 0], fB: [-40, 0], sa: -96, sg: 108, glow: 1 },
  chRewPull: { hip: [-14, -78], ln: -14, hd: 6, hF: [16, 12], hB: [-44, -24], fF: [34, 0], fB: [-46, 0], sa: -104, sg: 108, glow: 1 },
  // chutes
  chSwitchKick: { hip: [8, -86], ln: -26, hd: 10, hF: [8, -8], hB: [-14, 22], fF: [10, 0], fB: [98, -74], sa: -108, sg: 100 },
  chRoundKick: { hip: [6, -86], ln: -24, hd: 8, hF: [10, -10], hB: [-16, 20], fF: [96, -96], fB: [-10, 0], sa: -116, sg: 100 },
  chVaultW: { hip: [6, -70], ln: 24, hd: -4, hF: [44, -6], hB: [-12, 22], fF: [36, 0], fB: [-40, -10], sa: -60, sg: 96 },
  chFlyKick: { hip: [16, -110], ln: -40, hd: 14, hF: [-14, -6], hB: [-26, -12], fF: [112, -96], fB: [86, -82], sa: 160, sg: 90, glow: 0.6 },
  chScoopW: { hip: [-2, -52], ln: 24, hd: 2, hF: [36, 18], hB: [4, 30], fF: [30, 0], fB: [-36, 0], sa: 84, sg: 110 },
  chScoopKick: { hip: [6, -60], ln: 20, hd: -12, hF: [42, 18], hB: [-4, 28], fF: [82, -58], fB: [-42, 0], sa: 84, sg: 110 },
  chAirKickUp: { hip: [0, -88], ln: -28, hd: -14, hF: [20, -30], hB: [-16, -20], fF: [54, -156], fB: [-8, -40], sa: -116, sg: 96 },
  chScissorA: { hip: [0, -88], ln: -20, hd: -8, hF: [20, -36], hB: [-10, -30], fF: [80, -132], fB: [-24, -30], sa: -60, sg: 84, glow: 0.3 },
  chScissorB: { hip: [0, -88], ln: -24, hd: -8, hF: [10, -36], hB: [-10, -30], fF: [-10, -40], fB: [76, -140], sa: -150, sg: 84, glow: 0.3 },
  chDoubleKick: { hip: [0, -84], ln: -40, hd: -16, hF: [18, -32], hB: [-20, -8], fF: [84, -160], fB: [66, -150], sa: 180, sg: 84, glow: 1 },
  chHookKick: { hip: [8, -90], ln: 26, hd: 10, hF: [18, 8], hB: [-8, 22], fF: [22, 0], fB: [-106, -96], sa: -70, sg: 100 },
  chKnee: { hip: [12, -86], ln: 2, hd: -4, hF: [36, 4], hB: [-12, 30], fF: [30, -52], fB: [-24, 0], sa: -82, sg: 104 },
  // pêndulo: o ponteiro cravado à frente, as duas mãos no alto do cabo; o corpo balança em volta dele
  chPoleW: { hip: [30, -50], ln: 10, hd: 4, hF: [38, 11], fF: [40, 0], fB: [-34, 0], sa: 86, sg: 76, sb: 30, sbw: 1, glow: 0.4 },
  chPoleKick: { hip: [44, -74], ln: -24, hd: -10, hF: [54, 32], fF: [150, -104], fB: [136, -80], sa: 86, sg: 76, sb: 30, sbw: 1, glow: 0.6 },
  chPoleKick2: { hip: [46, -80], ln: -20, hd: -8, hF: [49, 39], fF: [146, -150], fB: [60, -30], sa: 86, sg: 76, sb: 30, sbw: 1, glow: 0.6 },
  chPoleAxeUp: { hip: [36, -96], ln: 10, hd: -14, hF: [32, 57], fF: [96, -196], fB: [10, -40], sa: 86, sg: 76, sb: 30, sbw: 1, glow: 1 },
  chPoleAxe: { hip: [40, -84], ln: 22, hd: 10, hF: [17, 42], fF: [124, -60], fB: [0, -20], sa: 86, sg: 76, sb: 30, sbw: 1, glow: 1 },
  // salto de quadro: atravessa de pé, o ponteiro em riste
  chSkip: { hip: [10, -78], ln: 16, hd: -6, hF: [50, -4], hB: [-30, 10], fF: [34, -6], fB: [-34, -8], sa: -8, sg: 70, glow: 0.8 },
}));

// atravessa o oponente até ficar a `gap` do outro lado, sem virar (encurralado na parede, fica do lado de cá)
function chPassThrough(M, F, O, f, f0, n, gap) {
  if (f === f0) {
    const side = O.x >= F.x ? 1 : -1;
    let x1 = O.x + side * gap;
    if (Math.abs(x1) > chLim() - 4) x1 = F.x;
    F.chPass = { x0: F.x, x1 };
  }
  const V = F.chPass;
  if (!V || f < f0 || f >= f0 + n) return;
  F.vx = (lerp(V.x0, V.x1, Ease.i2((f - f0 + 1) / n)) - F.x) / DT;
  if (f === f0 + n - 1) F.chPass = null;
}
const chFaceOpp = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };

Object.assign(MOVES.chrono, {
  // ---------- leve → : avanço ----------
  LF2: {
    name: 'Segundo Adiantado', s: 6, a: 3, r: 15,
    anim: [[0, 'chStep'], [2, { p: 'chStepW', gh: 0.3 }, 'o'], [6, { p: 'chStep', hip: [26, -62], gh: 0.8 }, 'snap'], [9, { p: 'chStep', gh: 0.3 }], [16, { p: 'chC3', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 620], [7, 240], [10, 0]],
    hits: [{ f: 6, n: 3, seg: CH_LINE, pad: 15, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'chCut', sfx: 'chCut' }],
    ev: [[2, 'chStepFx']],
  },
  // três em ponto: três estocadas andando, cada uma mais longe; o eco da primeira entra colado na
  // terceira, ele recua um passo e a última, com a mão no contrapeso, arremessa até a parede
  LCF: {
    name: 'Três em Ponto', s: 3, a: 22, r: 28, multi: true,
    anim: [
      [0, 'chStep'], [1, { p: 'chStepW', gh: 0.2 }, 'o'], [3, { p: 'chStep', gh: 1 }, 'snap'], [5, { p: 'chStepW', gh: 0.2 }, 'o'],
      [8, { p: 'chStep', hip: [24, -62], gh: 1 }, 'snap'], [10, { p: 'chStepW', gh: 0.2 }, 'o'], [13, { p: 'chStep', hip: [28, -60], gh: 1 }, 'snap'],
      [16, { p: 'chThrustW', gh: 0.2, glow: 1 }, 'o'], [20, { p: 'chThrustW', hip: [-20, -70], glow: 1 }], [22, { p: 'chThrust', gh: 1 }, 'snap'], [28, { p: 'chThrust', gh: 0.3 }],
      [40, { p: 'chC3', gh: 0 }, 'o'], [53, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 300], [12, 240], [15, 0], [20, 0], [21, 900], [26, 300], [29, 0]],
    hits: [
      { f: 3, n: 2, seg: CH_LINE, pad: 15, dmg: 18, stun: 22, bstun: 9, kb: [120, 0], stop: 3, h: 'mid', fx: 'chCut', sfx: 'chCut' },
      { f: 8, n: 2, seg: CH_LINE, pad: 15, dmg: 18, stun: 22, bstun: 9, kb: [120, 0], stop: 3, h: 'mid', fx: 'chCut', sfx: 'chCut' },
      { f: 13, n: 2, seg: CH_LINE, pad: 15, dmg: 18, stun: 28, bstun: 10, kb: [90, 0], stop: 4, h: 'mid', fx: 'chCut', sfx: 'chCut' },
      { f: 22, n: 4, seg: CH_LINE, pad: 20, dmg: 54, stun: 36, bstun: 16, kb: [1050, -240], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'chCutHuge', sfx: 'chCutBig', big: 2 },
    ],
    eco: { 0: { delay: 12, dmg: 14, stun: 26, kb: [60, 0] } },
    ev: [[1, 'chStepFx'], [5, 'chStepFx'], [10, 'chStepFx'], [16, 'chWhoosh'], [22, 'chBellHit']],
    cancel: ['X'], cw: [23, 50],
  },

  // ---------- leve ↓ : rasteira ----------
  LD2: {
    name: 'Segunda Rasteira', s: 6, a: 3, r: 15,
    anim: [[0, 'chLow'], [3, { p: 'chLowW', gh: 0.3 }, 'o'], [6, { p: 'chLow', hip: [14, -46], gh: 0.8 }, 'snap'], [9, { p: 'chLow', gh: 0.3 }], [16, { p: 'chLow', hip: [4, -54], sa: -8, glow: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: CH_LINE, pad: 15, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'chCut', sfx: 'chCut' }],
    ev: [[3, 'chWhoosh']],
  },
  // seis em ponto: duas varridas nas canelas, a subida levanta o oponente, ele salta e o ponteiro desce
  // de ponta; o eco da segunda varrida o pega no ar, e o ponteiro o crava no chão
  LCD: {
    name: 'Seis em Ponto', s: 4, a: 23, r: 29, multi: true,
    anim: [
      [0, 'chLow'], [2, { p: 'chLowW', gh: 0.2 }, 'o'], [4, { p: 'chLow', gh: 1 }, 'snap'],
      [6, { p: 'chLowW', sa: 178, gh: 0.2 }, 'o'], [9, { p: 'chLow', hip: [14, -46], gh: 1 }, 'snap'],
      [11, { p: 'chRiseW', hip: [-2, -52] }, 'o'], [13, { p: 'chRiseHit', gh: 0.9 }, 'snap'],
      [16, { p: 'chDiveW', gh: 0.3 }, 'o'], [20, { p: 'chDiveW', hip: [0, -98], glow: 1 }],
      [22, { p: 'chDive', gh: 1 }, 'snap'], [26, { p: 'chLand', gh: 0.4 }, 'o'], [34, { p: 'chLand', hip: [2, -56], glow: 0.6 }],
      [44, { p: 'chPlant', gh: 0 }, 'o'], [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 220], [10, 160], [12, 0], [26, 0]],
    impulse: [[13, -900, 330], [22, 1500, 60]],
    hits: [
      { f: 4, n: 2, seg: CH_LINE, pad: 15, dmg: 18, stun: 22, bstun: 9, kb: [70, 0], stop: 3, h: 'low', fx: 'chCut', sfx: 'chCut' },
      { f: 9, n: 2, seg: CH_LINE, pad: 16, dmg: 18, stun: 24, bstun: 10, kb: [60, 0], stop: 3, h: 'low', fx: 'chCut', sfx: 'chCut' },
      { f: 13, n: 3, seg: CH_LINE, pad: 18, dmg: 20, stun: 26, bstun: 10, kb: [40, -480], akb: [40, -480], stop: 4, h: 'mid', fx: 'chGear', sfx: 'chGearHit' },
      { f: 22, n: 5, seg: [CH_LINE, CH_LEG], pad: 22, dmg: 52, stun: 34, bstun: 16, kb: [80, -300], akb: [80, 1000], gb: true, stop: 10, h: 'high', fx: 'chCutHuge', sfx: 'chCutBig', big: 2 },
    ],
    eco: { 1: { delay: 10, dmg: 14, stun: 26, kb: [10, -420], akb: [10, -420] } },
    ev: [[2, 'chWhoosh'], [6, 'chWhoosh'], [13, 'chRiseUp'], [22, 'chBellHit'], [26, 'chSlamLand']],
    cancel: ['X'], cw: [27, 50],
  },

  // ---------- leve ↑ : lançador ----------
  // salta atrás do lançado e o ponteiro sobe de novo
  LU2: {
    name: 'Segunda Subida', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'chUpEnd'], [2, { p: 'chCrouch', gh: 0.2 }, 'o'], [4, { p: 'chAirUp', gh: 0.6 }, 'o'], [7, { p: 'chAirArcA', gh: 0.9 }, 'snap'], [11, { p: 'chAirUp', gh: 0.3 }], [20, { p: 'chFall', gh: 0 }, 'sine'], [30, 'chFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -780, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 80, 520);
    },
    hits: [{ f: 7, n: 4, seg: CH_LINE, pad: 20, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'chCut', sfx: 'chCut' }],
    ev: [[3, 'chStepFx']],
  },
  // corda do meio-dia: no ar, sobe cortando em volta do oponente (uma, duas, três horas), ergue o
  // ponteiro nas duas mãos acima dele e crava para baixo; ele pousa com o ponteiro fincado
  LCU: {
    name: 'Corda do Meio-Dia', s: 3, a: 24, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'chAirUp'], [1, { p: 'chAirCutW', gh: 0.2 }, 'o'], [3, { p: 'chAirArcA', gh: 1 }, 'snap'],
      [5, { p: 'chAirUp', gh: 0.2 }, 'o'], [7, { p: 'chAirArcB', gh: 1 }, 'snap'],
      [9, { p: 'chAirCutW', gh: 0.2 }, 'o'], [11, { p: 'chAirArcA', gh: 1 }, 'snap'],
      [14, { p: 'chAirArcW', gh: 0.2 }, 'o'], [19, { p: 'chAirArcW', hip: [0, -96], glow: 1 }], [21, { p: 'chAirNoon', gh: 1 }, 'snap'], [26, { p: 'chAirNoon', gh: 0.4 }],
      [34, { p: 'chDive', gh: 0.2 }, 'o'], [51, 'chFall', 'sine'],
    ],
    impulse: [[1, -640, 40], [14, -640, 30], [24, 1300, 30]],
    hits: [
      { f: 3, n: 2, seg: CH_LINE, pad: 18, dmg: 18, stun: 26, kb: [30, -500], akb: [30, -500], stop: 3, h: 'mid', fx: 'chCut', sfx: 'chCut' },
      { f: 7, n: 2, seg: CH_LINE, pad: 18, dmg: 20, stun: 26, kb: [30, -480], akb: [30, -480], stop: 3, h: 'mid', fx: 'chCut', sfx: 'chCut' },
      { f: 11, n: 2, seg: CH_LINE, pad: 18, dmg: 20, stun: 30, kb: [30, -560], akb: [30, -560], stop: 3, h: 'mid', fx: 'chCut', sfx: 'chCut' },
      { f: 21, n: 5, seg: CH_LINE, pad: 24, dmg: 62, stun: 36, kb: [60, -300], akb: [60, 1100], gb: true, stop: 10, h: 'high', fx: 'chCutHuge', sfx: 'chCutBig', big: 2 },
    ],
    ev: [[1, 'chWhoosh'], [5, 'chWhoosh'], [9, 'chWhoosh'], [14, 'chSpring'], [21, 'chBellHit']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'chSlamLand', o: {}, mv: 'LCU' }); },
    cancel: ['X'], cw: [22, 36],
  },

  // ---------- leve ← : contra-giro ----------
  // o contrapeso vem à frente, gira e fisga o oponente de volta
  LB2: {
    name: 'Contrapeso de Volta', s: 8, a: 4, r: 17,
    anim: [[0, 'chHopBack'], [2, { p: 'chSpinW', turn: 0.15 }, 'o'], [5, { p: 'chSpinBack', turn: 0.85, gh: 0.6 }, 'i2'], [8, { p: 'chHook', turn: 2, gh: 0.9 }, 'o'], [11, { p: 'chHook', turn: 2, gh: 0.3 }], [15, { p: 'chPull', turn: 2, gh: 0.5 }, 'o'], [29, { p: 'ready', turn: 2, gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [8, 140], [10, 0]],
    hits: [{ f: 8, n: 4, seg: CH_LINE, pad: 18, dmg: 30, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'chGear', sfx: 'chGearHit' }],
    ev: [[3, 'chWhoosh']],
  },
  // volta do ponteiro: dois cortes curtos; a mão aberta REBOBINA o oponente, arrastando-o para as costas
  // do Mestre (o eco bate nele no caminho); ele vira e ceifa do novo lado, duas vezes
  LCB: {
    name: 'Volta do Ponteiro', s: 3, a: 25, r: 26, multi: true, noPush: [3, 30],
    anim: [
      [0, 'chPull'], [1, { p: 'chC12', gh: 0.2 }, 'o'], [3, { p: 'chC3', gh: 1 }, 'snap'], [5, { p: 'chC6W', gh: 0.2 }, 'o'], [7, { p: 'chC45', gh: 1 }, 'snap'],
      [9, { p: 'chRewPalm', gh: 0.5 }, 'o'], [12, { p: 'chRewPull', gh: 0.8 }, 'o'], [18, { p: 'chRewPull', gh: 0.3 }],
      [20, { p: 'chC9', gh: 0.2 }, 'o'], [22, { p: 'chC3', gh: 1 }, 'snap'], [24, { p: 'chSpinW', gh: 0.2, glow: 1 }, 'o'], [28, { p: 'chSpin', gh: 1 }, 'snap'], [33, { p: 'chSpin', sa: -52, gh: 0.4 }],
      [44, { p: 'chPlant' }, 'o'], [54, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 120], [8, 80], [9, 0], [26, 0], [27, 260], [31, 0]],
    script(M, F, O, f) {
      if (f === 10 && CH_HURT.has(O.st)) {
        const x = F.x - F.face * 120;
        // na parede não há espaço atrás: o oponente fica do lado de cá
        if (Math.abs(x) < chLim() - 6) chDragTo(M, F, O, x, 0, 8);
      }
      if (f === 19) chFaceOpp(F, O);
    },
    hits: [
      { f: 3, n: 2, seg: CH_LINE, pad: 15, dmg: 18, stun: 26, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'chCut', sfx: 'chCut' },
      { f: 7, n: 2, seg: CH_LINE, pad: 15, dmg: 18, stun: 34, bstun: 10, kb: [20, 0], stop: 3, h: 'mid', fx: 'chCut', sfx: 'chCut' },
      { f: 22, n: 2, seg: CH_LINE, pad: 18, dmg: 18, stun: 28, bstun: 10, kb: [20, 0], stop: 3, h: 'mid', fx: 'chCut', sfx: 'chCut' },
      { f: 28, n: 4, seg: CH_LINE, pad: 20, dmg: 54, stun: 34, bstun: 16, kb: [960, -240], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'chCutHuge', sfx: 'chCutBig', big: 2 },
    ],
    eco: { 0: { delay: 12, dmg: 14, stun: 30, kb: [0, 0] } },
    ev: [[1, 'chWhoosh'], [9, 'chSpring'], [20, 'chWhoosh'], [24, 'chWhoosh'], [28, 'chBellHit']],
    cancel: ['X'], cw: [29, 50],
  },

  // ---------- chute parado ----------
  K2: {
    name: 'Segundo Compasso', s: 7, a: 4, r: 17,
    anim: [[0, 'chKick'], [3, { p: 'chKickW', fB: [20, -40], fF: [30, 0] }, 'o'], [7, { p: 'chSwitchKick', gh: 0.7 }, 'snap'], [11, { p: 'chSwitchKick', gh: 0.3 }], [18, { p: 'chKickW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: CH_HEEL, pad: 20, dmg: 40, stun: 23, bstun: 13, kb: [320, 0], stop: 5, h: 'mid', fx: 'chKick', sfx: 'K' }],
  },
  // tique-taque: o ritmo seco — dois chutes, tique, taque; uma pausa em que o eco do segundo repete o
  // golpe sozinho; mais dois e o chute redondo, com o ponteiro atrás, manda embora
  KC: {
    name: 'Tique-Taque', s: 3, a: 27, r: 22, multi: true,
    anim: [
      [0, 'chSwitchKick'], [1, { p: 'chKickW', gh: 0.2 }, 'o'], [3, { p: 'chKick', gh: 0.7 }, 'snap'],
      [5, { p: 'chChamber', gh: 0.2 }, 'o'], [7, { p: 'chSwitchKick', gh: 0.7 }, 'snap'],
      [9, { p: 'chChamber', gh: 0 }, 'o'], [15, { p: 'chChamber', hd: 8, glow: 0.8 }, 'sine'],
      [17, { p: 'chKick', gh: 0.7 }, 'snap'], [19, { p: 'chChamber', gh: 0.2 }, 'o'], [21, { p: 'chSwitchKick', gh: 0.7 }, 'snap'],
      [24, { p: 'chChamber', turn: 0.4, glow: 1 }, 'o'], [27, { p: 'chRoundKick', turn: 2, gh: 1 }, 'snap'], [32, { p: 'chRoundKick', turn: 2, gh: 0.3 }],
      [40, { p: 'ready', turn: 2, gh: 0 }, 'o'], [52, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [1, 220], [8, 120], [9, 0], [16, 0], [17, 180], [22, 80], [26, 200], [29, 0]],
    hits: [
      { f: 3, n: 2, seg: CH_LEG, pad: 22, dmg: 20, stun: 22, bstun: 10, kb: [100, 0], stop: 4, h: 'mid', fx: 'chKick', sfx: 'K' },
      { f: 7, n: 2, seg: CH_HEEL, pad: 22, dmg: 20, stun: 30, bstun: 10, kb: [70, 0], stop: 4, h: 'mid', fx: 'chKick', sfx: 'K' },
      { f: 17, n: 2, seg: CH_LEG, pad: 22, dmg: 20, stun: 22, bstun: 10, kb: [90, 0], stop: 4, h: 'mid', fx: 'chKick', sfx: 'K' },
      { f: 21, n: 2, seg: CH_HEEL, pad: 22, dmg: 20, stun: 26, bstun: 10, kb: [70, 0], stop: 4, h: 'mid', fx: 'chKick', sfx: 'K' },
      { f: 27, n: 4, seg: CH_LEG, pad: 26, dmg: 48, stun: 36, bstun: 16, kb: [780, -420], akb: [780, -440], wb: true, stop: 10, h: 'mid', fx: 'chCutHuge', sfx: 'K', big: 2 },
    ],
    eco: { 1: { delay: 6, dmg: 14, stun: 22, kb: [40, 0] } },
    ev: [[3, 'chTickFx'], [7, 'chTickFx'], [17, 'chTickFx'], [21, 'chTickFx'], [27, 'chBellHit']],
    cancel: ['X'], cw: [28, 46],
  },

  // ---------- chute → : avanço ----------
  KF2: {
    name: 'Passo Voador', s: 7, a: 5, r: 18,
    anim: [[0, 'chSideKick'], [3, { p: 'chVaultW', gh: 0.3 }, 'o'], [7, { p: 'chFlyKick', gh: 0.8 }, 'snap'], [12, { p: 'chFlyKick', gh: 0.3 }], [19, { p: 'chLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 780], [10, 520], [14, 0]],
    impulse: [[4, -420]],
    hits: [{ f: 7, n: 5, seg: CH_FEET, pad: 22, dmg: 42, stun: 22, bstun: 13, kb: [340, 0], akb: [340, -200], stop: 5, h: 'mid', fx: 'chKick', sfx: 'K' }],
    ev: [[3, 'chStepFx']],
  },
  // segundo perdido: chute, joelhada e o empurrão que o manda longe; a mão aberta REBOBINA o oponente de
  // volta até o pé, e a voadora, já no ar, arremessa de vez
  KCF: {
    name: 'Segundo Perdido', s: 3, a: 25, r: 28, multi: true,
    anim: [
      [0, 'chFlyKick'], [1, { p: 'chCraneW', gh: 0.2 }, 'o'], [3, { p: 'chSideKick', gh: 0.7 }, 'snap'],
      [5, { p: 'chKickW', gh: 0.2 }, 'o'], [7, { p: 'chKnee', gh: 0.7 }, 'snap'],
      [9, { p: 'chCraneW', gh: 0.2 }, 'o'], [11, { p: 'chSideKick', gh: 0.9 }, 'snap'],
      [13, { p: 'chRewPalm', gh: 0.5 }, 'o'], [15, { p: 'chRewPull', gh: 0.8 }, 'o'], [20, { p: 'chVaultW', gh: 0.3 }, 'o'], [24, { p: 'chFlyKick', gh: 1 }, 'snap'], [29, { p: 'chFlyKick', gh: 0.4 }],
      [37, { p: 'chLand', gh: 0 }, 'o'], [53, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 240], [12, 200], [13, 0], [21, 0], [22, 520], [28, 300], [31, 0]],
    impulse: [[21, -480]],
    script(M, F, O, f) { if (f === 14 && CH_HURT.has(O.st)) chDragTo(M, F, O, F.x + F.face * 90, 0, 6); },
    hits: [
      { f: 3, n: 2, seg: ['hip', 'kF', 'fF'], pad: 20, dmg: 22, stun: 20, bstun: 10, kb: [140, 0], stop: 4, h: 'mid', fx: 'chKick', sfx: 'K' },
      { f: 7, n: 2, seg: ['hip', 'kF'], pad: 24, dmg: 20, stun: 20, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'chKick', sfx: 'K' },
      { f: 11, n: 2, seg: ['hip', 'kF', 'fF'], pad: 22, dmg: 24, stun: 32, bstun: 10, kb: [420, 0], stop: 5, h: 'mid', fx: 'chKick', sfx: 'K' },
      { f: 24, n: 4, seg: CH_FEET, pad: 26, dmg: 66, stun: 36, bstun: 16, kb: [1050, -260], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'chCutHuge', sfx: 'K', big: 2 },
    ],
    ev: [[13, 'chSpring'], [20, 'chStepFx'], [24, 'chBellHit']],
    cancel: ['X'], cw: [25, 50],
  },

  // ---------- chute ↓ : rasteira ----------
  KD2: {
    name: 'Pá do Relojoeiro', s: 5, a: 4, r: 17,
    anim: [[0, 'chSweepLow'], [2, { p: 'chScoopW', gh: 0.2 }, 'o'], [5, { p: 'chScoopKick', gh: 0.8 }, 'snap'], [9, { p: 'chScoopKick', gh: 0.3 }], [16, { p: 'chScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: CH_LEG, pad: 22, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'chKick', sfx: 'K' }],
  },
  // pêndulo: crava o ponteiro à frente e, pendurado no cabo, as pernas balançam: dois chutes e o
  // machado de calcanhar que crava o oponente; arranca o ponteiro com um tranco
  KCD: {
    name: 'Pêndulo', s: 3, a: 23, r: 30, multi: true,
    anim: [
      [0, 'chScoopKick'], [1, { p: 'chSweepLowW', gh: 0.2 }, 'o'], [3, { p: 'chScoopKick', gh: 1 }, 'snap'],
      [6, { p: 'chPoleW', gh: 0.2 }, 'o'], [9, { p: 'chPoleKick', gh: 0.9 }, 'snap'],
      [12, { p: 'chPoleW', gh: 0.2 }, 'o'], [15, { p: 'chPoleKick2', gh: 0.9 }, 'snap'],
      [19, { p: 'chPoleAxeUp', gh: 0.3 }, 'o'], [22, { p: 'chPoleAxe', gh: 1 }, 'snap'], [27, { p: 'chPoleAxe', gh: 0.2 }],
      [33, { p: 'chPoleW' }, 'o'], [42, { p: 'chPlant', gh: 0.3 }, 'o'], [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 240], [4, 0]],
    hits: [
      { f: 3, n: 3, seg: CH_LEG, pad: 22, dmg: 24, stun: 26, bstun: 10, kb: [30, -300], akb: [30, -280], stop: 4, h: 'low', fx: 'chKick', sfx: 'K' },
      { f: 9, n: 3, seg: CH_FEET, pad: 24, dmg: 30, stun: 26, bstun: 10, kb: [40, -320], akb: [40, -320], stop: 4, h: 'mid', fx: 'chKick', sfx: 'K' },
      { f: 15, n: 3, seg: CH_LEG, pad: 24, dmg: 28, stun: 28, bstun: 10, kb: [20, -300], akb: [20, -300], stop: 4, h: 'mid', fx: 'chKick', sfx: 'K' },
      { f: 22, n: 4, seg: CH_FEET, pad: 26, dmg: 54, stun: 34, bstun: 16, kb: [80, -300], akb: [80, 1000], gb: true, stop: 10, h: 'high', fx: 'chCutHuge', sfx: 'K', big: 2 },
    ],
    ev: [[1, 'chPlantFx'], [22, 'chBellHit'], [33, 'chPlantFx']],
    cancel: ['X'], cw: [23, 50],
  },

  // ---------- chute ↑ : lançador ----------
  KU2: {
    name: 'Corda Subindo', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'chCrescent'], [2, { p: 'chTuck', gh: 0.3 }, 'o'], [6, { p: 'chAirKickUp', gh: 0.8 }, 'snap'], [10, { p: 'chAirKickUp', gh: 0.3 }], [18, { p: 'chFall', gh: 0 }, 'o'], [28, 'chFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: CH_LEG, pad: 24, dmg: 40, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'chKick', sfx: 'K' }],
    ev: [[2, 'chStepFx']],
  },
  // corda do relógio: tesoura no ar enquanto o ponteiro gira como uma corda sendo dada; um corte, e o
  // chute duplo lança o oponente; a mola estala
  KCU: {
    name: 'Corda do Relógio', s: 3, a: 23, r: 20, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'chAirKickUp'], [1, { p: 'chTuck', gh: 0.3 }, 'o'], [3, { p: 'chScissorA', gh: 0.8 }, 'snap'],
      [5, { p: 'chTuck', sa: 40 }, 'o'], [7, { p: 'chScissorB', gh: 0.8 }, 'snap'],
      [9, { p: 'chAirUp', gh: 0.2 }, 'o'], [11, { p: 'chAirArcA', gh: 1 }, 'snap'],
      [14, { p: 'chAirUp', gh: 0.3 }, 'o'], [18, { p: 'chTuck', glow: 1 }, 'o'], [22, { p: 'chDoubleKick', gh: 1, rot: 4 }, 'snap'], [28, { p: 'chDoubleKick', gh: 0.5, rot: -24 }],
      [46, { p: 'chFall', rot: 0, gh: 0 }, 'sine'],
    ],
    impulse: [[1, -680, 40], [18, -520, 20]],
    hits: [
      { f: 3, n: 2, seg: CH_FEET, pad: 24, dmg: 24, stun: 26, kb: [30, -500], akb: [30, -500], stop: 3, h: 'mid', fx: 'chKick', sfx: 'K' },
      { f: 7, n: 2, seg: CH_FEET, pad: 24, dmg: 24, stun: 26, kb: [30, -500], akb: [30, -500], stop: 3, h: 'mid', fx: 'chKick', sfx: 'K' },
      { f: 11, n: 3, seg: CH_LINE, pad: 20, dmg: 26, stun: 30, kb: [30, -520], akb: [30, -520], stop: 4, h: 'mid', fx: 'chCut', sfx: 'chCut' },
      { f: 22, n: 4, seg: CH_FEET, pad: 26, dmg: 58, stun: 36, kb: [240, -1200], akb: [240, -1200], stop: 10, h: 'mid', fx: 'chCutHuge', sfx: 'K', big: 2 },
    ],
    ev: [[3, 'chSpring'], [9, 'chWhoosh'], [22, 'chBellHit']],
    cancel: ['X'], cw: [23, 36],
  },

  // ---------- chute ← : contra-giro ----------
  // dispara girando e fisga o oponente com o calcanhar, trazendo-o de volta
  KB2: {
    name: 'Calcanhar de Volta', s: 6, a: 4, r: 18,
    anim: [[0, { p: 'chBackKick', turn: 2 }], [3, { p: 'chChamber', turn: 2.5, gh: 0.4 }, 'i2'], [6, { p: 'chHookKick', turn: 3, gh: 0.9 }, 'snap'], [10, { p: 'chHookKick', turn: 3.15, gh: 0.3 }], [17, { p: 'ready', turn: 4, gh: 0 }, 'o'], [28, { p: 'ready', turn: 4 }, 'sine']],
    vel: [[0, 0], [2, 960], [7, 360], [10, 0]],
    hits: [{ f: 6, n: 4, seg: CH_HEEL, pad: 22, dmg: 40, stun: 26, bstun: 13, kb: [0, 0], akb: [0, -300], pullTo: 80, stop: 5, h: 'high', fx: 'chKick', sfx: 'K' }],
    ev: [[2, 'chStepFx']],
  },
  // hora trocada: um salto de quadro atravessa o oponente com o ponteiro em riste; do outro lado o coice
  // sai sem olhar; o eco, que ficou do lado antigo, bate; ele vira e o chute o manda embora do novo lado
  KCB: {
    name: 'Hora Trocada', s: 3, a: 25, r: 26, multi: true, noPush: [2, 22],
    anim: [
      [0, 'chHookKick'], [2, { p: 'chSkip', gh: 0.8 }, 'o'], [4, { p: 'chSkip', gh: 1 }, 'snap'], [10, { p: 'chSkip', gh: 0.8 }],
      [12, { p: 'chChamber', gh: 0.2 }, 'o'], [14, { p: 'chHookKick', gh: 0.9 }, 'snap'], [17, { p: 'chHookKick', gh: 0.3 }],
      [20, { p: 'chChamber', gh: 0, glow: 0.8 }, 'o'], [24, { p: 'chChamber', glow: 1 }], [27, { p: 'chRoundKick', gh: 1 }, 'snap'], [32, { p: 'chRoundKick', gh: 0.3 }],
      [42, { p: 'ready', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    vel: [[0, 0], [26, 0], [27, 240], [31, 0]],
    script(M, F, O, f) {
      chPassThrough(M, F, O, f, 4, 7, 104);
      if (f === 19) chFaceOpp(F, O);
    },
    hits: [
      { f: 5, n: 4, seg: CH_LINE, pad: 18, dmg: 26, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'chCut', sfx: 'chCut' },
      { f: 14, n: 3, seg: CH_HEEL, pad: 26, dmg: 26, stun: 34, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'chKick', sfx: 'K' },
      { f: 27, n: 4, seg: CH_LEG, pad: 26, dmg: 64, stun: 34, bstun: 16, kb: [1000, -260], akb: [1000, -260], wb: true, stop: 10, h: 'mid', fx: 'chCutHuge', sfx: 'K', big: 2 },
    ],
    eco: { 0: { delay: 15, dmg: 14, stun: 30, kb: [0, 0] } },
    ev: [[2, 'chDashTrail'], [20, 'chSpring'], [27, 'chBellHit']],
    cancel: ['X'], cw: [28, 50],
  },
});

// todo golpe do Mestre passa pelo roteiro dos ecos (chTrack, em chrono.js) antes do roteiro próprio
for (const id in MOVES.chrono) {
  const d = MOVES.chrono[id], own = d.script;
  if (!d.eco) continue;
  d.script = own ? (M, F, O, f) => { chTrack(M, F, O, d); own(M, F, O, f); } : (M, F, O) => chTrack(M, F, O, d);
}
