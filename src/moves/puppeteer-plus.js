// Mestre das Marionetes — golpes por direção e combo fluido. O boneco soca avançando num passo de
// fio, sobe pela frente até o alto, estala nas canelas e o titereiro recua; o boneco afunda o palco
// à frente; o corpo inteiro gira com o boneco aberto em roda. Chutes do próprio titereiro: o chute da
// casaca avançando, o crescente e o coice elegante de costas.
// O combo fluido parado é a assinatura DOIS CORPOS: a pinça em pingue-pongue entre o titereiro e o boneco.
'use strict';

Object.assign(CHAR_DEFS.puppeteer.poses, ppPoses({
  // passo de fio: desliza e o boneco soca reto
  ppStepW: { hip: [-14, -80], ln: -4, hd: 2, hF: [10, -26], hB: [-16, 26], fF: [34, 0], fB: [-46, 0], pl: 44, pa: 80 },
  ppStep: { hip: [18, -74], ln: 20, hd: -6, hF: [56, -16], hB: [-20, 28], fF: [64, 0], fB: [-44, 0], pl: 120, pa: 4, aux: 1 },
  // o boneco sobe pela frente até o céu
  ppUpW: { hip: [-4, -66], ln: 20, hd: 2, hF: [30, 20], hB: [2, 34], fF: [40, 0], fB: [-38, 0], pl: 70, pa: 100, aux: 1 },
  ppUpMid: { hip: [6, -80], ln: 6, hd: -6, hF: [48, -14], hB: [-12, 28], fF: [44, 0], fB: [-38, 0], pl: 136, pa: -22, aux: 1 },
  ppUpHigh: { hip: [8, -86], ln: -6, hd: -14, hF: [28, -54], hB: [-14, 24], fF: [42, 0], fB: [-34, 0], pl: 150, pa: -84, aux: 2 },
  // fio rasteiro: agachado, o boneco corre rente ao chão
  ppLowW: { hip: [-8, -60], ln: 22, hd: 2, hF: [16, 26], hB: [2, 38], fF: [40, 0], fB: [-44, 0], pl: 60, pa: 120, aux: 4 },
  ppLow: { hip: [10, -50], ln: 32, hd: -10, hF: [56, 30], hB: [4, 40], fF: [56, 0], fB: [-52, 0], pl: 150, pa: 14, aux: 4 },
  // recuo do titereiro: o boneco bate do alto e só depois ele salta para trás
  ppBackW: { hip: [-4, -84], ln: -8, hd: 2, hF: [18, -44], hB: [8, 26], fF: [40, 0], fB: [-40, 0], pl: 76, pa: -110, aux: 2 },
  ppBack: { hip: [-10, -78], ln: 10, hd: -4, hF: [52, -8], hB: [-12, 28], fF: [34, 0], fB: [-48, 0], pl: 140, pa: 6, aux: 1, glow: 0.3 },
  ppHopBack: { hip: [-24, -86], ln: -14, hd: 6, hF: [34, -8], hB: [-20, 18], fF: [20, -14], fB: [-40, -10] },
  // revés de fio: a mão cruza o peito e o boneco volta estalando
  ppBackhandW: { hip: [-6, -80], ln: 4, hd: 2, hF: [-10, -10], hB: [12, 28], fF: [38, 0], fB: [-42, 0], pl: 80, pa: 160, aux: 1 },
  ppBackhand: { hip: [10, -78], ln: 18, hd: -4, hF: [56, -18], hB: [-14, 28], fF: [52, 0], fB: [-44, 0], pl: 140, pa: -10, aux: 1, glow: 0.3 },
  // marionete no chão: o boneco sobe e afunda o palco à frente
  ppQuakeW: { hip: [-6, -90], ln: -8, hd: -8, hF: [18, -60], hB: [-14, 20], fF: [38, 0], fB: [-40, 0], pl: 120, pa: -100, aux: 2, glow: 0.5 },
  ppQuake: { hip: [8, -54], ln: 30, hd: 6, hF: [40, 28], hB: [-8, 36], fF: [50, 0], fB: [-44, 0], pl: 150, pa: 44, aux: 2, glow: 1 },
  // giro do teatro: o corpo inteiro gira com o boneco aberto em roda
  ppSpinW: { hip: [-10, -80], ln: -6, hd: 4, hF: [-14, -12], hB: [-22, 18], fF: [36, 0], fB: [-46, 0], pl: 100, pa: 170, aux: 3 },
  ppSpin: { hip: [10, -76], ln: 14, hd: -4, hF: [60, -16], hB: [-12, 26], fF: [52, 0], fB: [-46, 0], pl: 190, pa: -6, aux: 3, glow: 0.6 },
  // chutes do titereiro
  ppChamber: { hip: [-4, -88], ln: -6, hd: 0, hF: [26, -18], hB: [-14, 24], fF: [30, -50], fB: [-10, 0] },
  ppCraneW: { hip: [-6, -86], ln: -6, hd: 0, hF: [22, -20], hB: [-16, 24], fF: [26, -44], fB: [-14, 0] },
  ppSideKick: { hip: [10, -88], ln: -32, hd: 14, hF: [4, -10], hB: [-24, 14], fF: [104, -72], fB: [-16, -6] },
  ppKickRiseW: { hip: [-2, -72], ln: 14, hd: 0, hF: [28, -2], hB: [-8, 30], fF: [36, 0], fB: [-36, 0] },
  ppCrescent: { hip: [6, -92], ln: -26, hd: -12, hF: [18, -24], hB: [-18, 18], fF: [70, -120], fB: [-10, -10] },
  ppBackKick: { hip: [6, -86], ln: 26, hd: 10, hF: [18, -4], hB: [-8, 30], fF: [24, 0], fB: [-102, -84] },
}));

Object.assign(MOVES.puppeteer, {
  // desliza e o boneco soca reto à frente (do ombro ao boneco: acerta mesmo colado)
  LF: {
    name: 'Passo de Fio', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [4, 'ppStepW', 'o'], [7, { p: 'ppStep', gh: 0.7 }, 'snap'], [10, { p: 'ppStep', gh: 0.3 }], [16, { p: 'ppStep', hip: [12, -76], pl: 80, pa: 40, aux: 0, gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [4, 540], [9, 200], [12, 0]],
    hits: [{ f: 7, n: 3, seg: PP_REACH, pad: 22, dmg: 38, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'puppet', sfx: 'wood' }],
    ev: [[4, 'ppStepDust']],
  },
  // o boneco sobe pela frente do peito até o céu: levanta o oponente
  LU: {
    name: 'Fio ao Alto', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'ppUpW', 'o'], [6, { p: 'ppUpMid', gh: 0.7 }, 'snap'], [9, { p: 'ppUpHigh', gh: 0.6 }], [14, { p: 'ppUpHigh', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 150], [7, 0]],
    hits: [{ f: 6, n: 4, seg: PP_DOLL, pad: 26, dmg: 36, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'puppet', sfx: 'wood' }],
  },
  // o boneco corre rente ao chão e estala nas canelas
  LD: {
    name: 'Fio Rasteiro', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'ppLowW', 'o'], [6, { p: 'ppLow', gh: 0.7 }, 'snap'], [9, 'ppLow'], [15, { p: 'ppLowW', pl: 80, pa: 70, aux: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: PP_REACH, pad: 20, dmg: 34, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'puppet', sfx: 'wood' }],
  },
  // o boneco desce do alto e só depois o titereiro salta para trás
  LB: {
    name: 'Recuo do Titereiro', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'ppBackW', 'o'], [5, { p: 'ppBack', gh: 0.8 }, 'snap'], [9, { p: 'ppBack', gh: 0.3 }], [14, { p: 'ppHopBack', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [6, -80], [9, -420], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: PP_REACH, pad: 22, dmg: 34, stun: 18, bstun: 12, kb: [280, 0], stop: 4, h: 'high', fx: 'puppet', sfx: 'wood' }],
  },
  // o boneco afunda o palco à frente: lascas sobem e derrubam
  HD: {
    name: 'Marionete no Chão', s: 14, a: 4, r: 22,
    anim: [[0, 'ready'], [8, 'ppQuakeW', 'o'], [14, { p: 'ppQuake', gh: 0.6 }, 'snap'], [18, { p: 'ppQuake', gh: 0.2 }], [28, { p: 'ppQuake', hip: [6, -64], pl: 90, aux: 0, glow: 0.3 }], [40, 'ready', 'sine']],
    vel: [[0, 0], [8, 120], [14, 0]],
    hits: [{ f: 14, n: 4, seg: [PP_REACH, ['hip', 'kF', 'fF']], pad: 18, dmg: 64, stun: 24, bstun: 14, kb: [260, -300], kd: true, stop: 7, h: 'low', fx: 'puppetBig', sfx: 'woodHit', big: 1, g: 30 }],
    ev: [[14, 'ppStageQuake']],
  },
  // giro do corpo inteiro com o boneco aberto em roda (quica na parede)
  HB: {
    name: 'Giro do Teatro', s: 16, a: 5, r: 17,
    anim: [
      [0, 'ready'], [6, { p: 'ppSpinW', turn: 0 }, 'o'], [10, { p: 'ppSpinW', turn: 0.6 }, 'i2'], [14, { p: 'ppSpin', turn: 1.3, gh: 0.8 }],
      [17, { p: 'ppSpin', turn: 2, gh: 1 }, 'o'], [21, { p: 'ppSpin', turn: 2, pa: 30, gh: 0.4 }], [38, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 160], [18, 80], [22, 0]],
    hits: [{ f: 16, n: 5, seg: PP_REACH, pad: 24, dmg: 76, stun: 26, bstun: 16, kb: [720, -260], wb: true, stop: 8, h: 'mid', fx: 'puppetBig', sfx: 'woodHit', big: 1 }],
    ev: [[14, 'ppTrail']],
  },
  // chute lateral avançando com a casaca aberta; empurra no chão (o oponente fica de pé)
  KF: {
    name: 'Chute da Casaca', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'ppCraneW', 'o'], [7, { p: 'ppSideKick', gh: 0.8 }, 'snap'], [13, { p: 'ppSideKick', gh: 0.3 }], [21, { p: 'ppCraneW', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 100], [6, 380], [12, 160], [16, 0]],
    hits: [{ f: 7, n: 6, seg: ['hip', 'kF', 'fF'], pad: 20, dmg: 58, stun: 24, bstun: 14, kb: [560, 0], stop: 6, h: 'mid', fx: 'hit', sfx: 'K', big: 1 }],
  },
  // chute crescente: o pé passa pela frente do peito e sobe, levando o oponente (pule para perseguir)
  KU: {
    name: 'Chute Crescente', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'ppKickRiseW', 'o'], [8, { p: 'ppCrescent', fF: [92, -84], gh: 0.8 }, 'snap'], [12, { p: 'ppCrescent', fF: [40, -160], gh: 0.4 }], [20, { p: 'ppFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -740, 60]],
    hits: [{ f: 8, n: 5, seg: PP_LEG, pad: 22, dmg: 54, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'hit', sfx: 'K', big: 1 }],
    jc: true, cw: [8, 26],
  },
  // coice elegante de costas: empurra no chão (o oponente fica de pé para o puxão)
  KB: {
    name: 'Coice Elegante', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'ppChamber', turn: 0.5 }, 'i2'], [9, { p: 'ppBackKick', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'ppBackKick', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: PP_HEEL, pad: 20, dmg: 58, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'hit', sfx: 'K', big: 1 }],
  },
  // combo fluido (assinatura): pinça a dois corpos. O boneco salta por cima do oponente e fica atrás
  // dele; o titereiro (com a cruz) e o boneco batem alternados dos dois lados, cada vez mais rápido —
  // o oponente vai e volta entre os dois corpos — e fecham num aplauso: os dois juntos, que o lança
  LC: ppMove({
    name: 'Pinça a Dois Corpos', s: 3, a: 30, r: 18, multi: true,
    anim: [
      [0, 'ready'], [1, { p: 'ppJabW', gh: 0.2 }, 'o'], [3, { p: 'ppJab', gh: 0.7 }, 'snap'], [6, { p: 'ppConductA', gh: 0.2 }, 'o'], [9, { p: 'ppConductB' }, 'o'],
      [11, { p: 'ppWhipW', gh: 0.2 }, 'o'], [13, { p: 'ppWhip', gh: 0.8 }, 'snap'], [16, { p: 'ppConductB' }, 'o'], [19, { p: 'ppWhipW', gh: 0.2 }, 'o'],
      [21, { p: 'ppWhip', gh: 0.8 }, 'snap'], [23, { p: 'ppConductA' }, 'o'], [26, { p: 'ppWhipW', hF: [-12, -46], gh: 0.2 }, 'o'],
      [29, { p: 'ppClap', gh: 1 }, 'snap'], [36, { p: 'ppClap', gh: 0.4 }], [51, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 160], [4, 0]],
    script(M, F, O, f) {
      if (f === 1) F.ppS = ppSide(F, O);
      if (f === 4) ppThrowDoll(M, F, O, ppBehind(F, O, 70), -PP_DOLL_HIP, 5, 120, PP_MODE.stand, { fly: PP_MODE.star });
      const P = ppDollOf(M, F);
      if (!P || P.fl) return;
      if (f < 36) {
        const k = (f >= 9 && f <= 11) || (f >= 17 && f <= 19) || (f >= 24 && f <= 26) || (f >= 30 && f <= 33);
        ppFollow(P, O, F.ppS * (k ? 52 : 76), -PP_DOLL_HIP); ppDollMode(P, k ? PP_MODE.punch : PP_MODE.stand);
      }
      if (f === 40) ppRecallDoll(M, F);
    },
    hits: [
      { f: 3, n: 2, seg: PP_DOLL, pad: 24, dmg: 16, stun: 22, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'puppet', sfx: 'wood' },
      { f: 13, n: 2, seg: ['sh', 'eF', 'hF'], pad: 26, dmg: 16, stun: 22, bstun: 9, kb: [90, 0], stop: 3, h: 'mid', fx: 'puppetString', sfx: 'strings' },
      { f: 21, n: 2, seg: ['sh', 'eF', 'hF'], pad: 26, dmg: 12, stun: 22, bstun: 9, kb: [90, 0], stop: 3, h: 'mid', fx: 'puppetString', sfx: 'strings' },
      { f: 29, n: 2, seg: [['sh', 'eF', 'hF'], ['hB']], pad: 26, dmg: 12, stun: 24, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'puppet', sfx: 'wood' },
    ],
    dh: [
      { f: 9, n: 3, pd: 'F', dmg: 16, stun: 22, bstun: 9, kb: [160, 0], pullTo: 98, stop: 3, h: 'mid', fx: 'puppet', sfx: 'wood', back: true, w: 64 },
      { f: 17, n: 3, pd: 'F', dmg: 16, stun: 22, bstun: 9, kb: [160, 0], pullTo: 98, stop: 3, h: 'mid', fx: 'puppet', sfx: 'wood', back: true, w: 64 },
      { f: 24, n: 3, pd: 'F', dmg: 12, stun: 22, bstun: 9, kb: [160, 0], pullTo: 98, stop: 3, h: 'mid', fx: 'puppet', sfx: 'wood', back: true, w: 64 },
      { f: 30, n: 4, pd: 'F', w: 64, dmg: 30, stun: 34, bstun: 16, kb: [80, -980], akb: [80, -980], stop: 10, h: 'mid', fx: 'puppetHuge', sfx: 'woodHit', big: 2, back: true },
    ],
    ev: [[4, 'ppTrail'], [30, 'ppBurst']],
    cancel: ['X'], cw: [31, 46],
  }),
});

// rotas novas da IA (as sequências entram sozinhas); o plano e o alcance continuam os da base
// (o AI_PLUS substitui as rotas da base: as que usam os especiais do boneco entram aqui também)
AI_PLUS.puppeteer = {
  poke: ['L1', 'LF', 'LD', 'KD', 'KF', 'HF', 'SN'], antiAir: ['HU', 'LU', 'KU', 'SU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'L2', 'LC'], ['L1', 'L2', 'L3'], ['L1', 'L2', 'SN'], ['L1', 'L2', 'SF'], ['K', 'K2', 'SF'], ['K', 'SF'], ['L1', 'L2', 'SU'],
    ['K', 'KU', 'J', 'JL', 'JK'], ['LD', 'KB'], ['HD'], ['HB'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'K2', 'KC'], ['L1', 'L2', 'LC']],
};
