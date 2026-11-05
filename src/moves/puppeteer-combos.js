// Mestre das Marionetes — sequências de leve e de chute por direção (etapa 2 e combo fluido de cada
// direção). Os combos fluidos são DOIS CORPOS: o boneco sai da cruz, fica no palco e luta junto, cada
// combo de um jeito. Leve: a pinça em pingue-pongue que acelera e fecha num aplauso (parado), o desfile
// que carrega o oponente entre os dois corpos (→), o fio-armadilha rente ao chão e o boneco que cai
// como martelo (↓), a marionete viva erguida pelos fios (↑) e a troca de palco pelos fios (←).
// Chute: o dueto de chutes em coro com o boneco chutado como bola (parado), o trampolim de madeira
// (→), a gangorra (↓), o trapézio de fios (↑) e o salto por cima do boneco (←).
'use strict';

Object.assign(CHAR_DEFS.puppeteer.poses, ppPoses({
  // os fios fisgam o pescoço do oponente por cima e puxam de volta
  ppCHookPull: { hip: [10, -80], ln: 14, hd: -4, hF: [56, -30], hB: [-12, 24], fF: [52, 0], fB: [-44, 0], pl: 120, pa: 28, aux: 1 },
  // chute alto para a frente (perna esticada para o alto)
  ppCKickUp: { hip: [-6, -96], ln: -30, hd: -6, hF: [28, -24], hB: [-16, 16], fF: [70, -116], fB: [-10, 0] },
  // no ar: o boneco para cima, em roda e cravando
  ppCAirUp: { hip: [0, -88], ln: -4, hd: -12, hF: [40, -40], hB: [-16, 10], fF: [24, -40], fB: [-12, -18], pl: 130, pa: -56, aux: 1 },
  ppCAirWheel: { hip: [0, -88], ln: 6, hd: -6, hF: [40, -18], hB: [-14, 20], fF: [26, -42], fB: [-14, -24], pl: 120, aux: 3, glow: 0.6 },
  ppCAirSmash: { hip: [0, -88], ln: 30, hd: 16, hF: [26, 20], hB: [-14, 26], fF: [10, -40], fB: [-20, -26], pl: 110, pa: 70, aux: 2, glow: 0.8 },
  // trapézio: os fios presos no alto à frente e o corpo passando por cima do oponente
  ppCVaultW: { hip: [8, -74], ln: 26, hd: -4, hF: [36, -44], hB: [26, -12], fF: [44, 0], fB: [-40, 0], pl: 90, pa: -70, aux: 2 },
  ppCVaultTop: { hip: [-24, -92], ln: 34, hd: 16, hF: [-10, 40], hB: [-16, 30], fF: [-34, -44], fB: [-52, -24], pl: 62, pa: 90, aux: 0, glow: 0.6 },
  // chutes do titereiro (o boneco balança solto)
  ppCSwitchKick: { hip: [8, -86], ln: -26, hd: 10, hF: [10, -14], hB: [-14, 22], fF: [10, 0], fB: [98, -74] },
  ppCRoundKick: { hip: [6, -86], ln: -24, hd: 8, hF: [8, -18], hB: [-14, 20], fF: [96, -96], fB: [-10, 0] },
  ppCVaultKickW: { hip: [6, -74], ln: 24, hd: -4, hF: [44, -14], hB: [-12, 22], fF: [36, 0], fB: [-40, -10], pl: 160, pa: 20, aux: 2 },
  ppCFlyKick: { hip: [16, -110], ln: -40, hd: 14, hF: [-14, 4], hB: [-26, -12], fF: [112, -96], fB: [86, -82], pl: 110, pa: 176, aux: 3, glow: 0.6 },
  ppCScoopW: { hip: [-2, -54], ln: 24, hd: 2, hF: [30, 18], hB: [4, 30], fF: [30, 0], fB: [-36, 0] },
  ppCScoopKick: { hip: [6, -62], ln: 20, hd: -12, hF: [34, 20], hB: [-4, 28], fF: [82, -58], fB: [-42, 0] },
  ppCAxeUp: { hip: [6, -92], ln: -18, hd: -8, hF: [24, -44], hB: [-10, -30], fF: [56, -178], fB: [-10, -30] },
  ppCAxeDown: { hip: [12, -86], ln: 22, hd: 10, hF: [24, -24], hB: [-8, -10], fF: [84, -28], fB: [-14, -36], glow: 0.8 },
  ppCAirKickUp: { hip: [0, -88], ln: -28, hd: -14, hF: [16, -34], hB: [-16, -20], fF: [54, -156], fB: [-8, -40] },
  ppCScissorA: { hip: [0, -88], ln: -20, hd: -8, hF: [20, -44], hB: [-10, -30], fF: [80, -132], fB: [-24, -30] },
  ppCScissorB: { hip: [0, -88], ln: -24, hd: -8, hF: [20, -44], hB: [-10, -30], fF: [-10, -40], fB: [76, -140] },
  // pausa no ar com o boneco aberto em estrela e o chute duplo que lança
  ppCSpread: { hip: [0, -86], ln: 2, hd: 8, hF: [40, -34], hB: [-36, -26], fF: [18, -34], fB: [-14, -36], pl: 110, pa: -40, aux: 3, glow: 1 },
  ppCDoubleKick: { hip: [0, -84], ln: -40, hd: -16, hF: [26, -38], hB: [-20, -8], fF: [84, -160], fB: [66, -150], glow: 1 },
  ppCHookKick: { hip: [8, -90], ln: 26, hd: 10, hF: [16, -8], hB: [-8, 22], fF: [22, 0], fB: [-106, -96] },
  // DOIS CORPOS: o aplauso das duas mãos, o empurrão duplo, a cruz que ergue o oponente pelos fios
  ppClap: { hip: [6, -82], ln: 10, hd: -2, hF: [50, -26], hB: [40, -22], fF: [40, 0], fB: [-32, 0], glow: 1 },
  ppShove: { hip: [16, -74], ln: 22, hd: -6, hF: [58, -22], hB: [52, -14], fF: [60, 0], fB: [-44, 0], glow: 1 },
  ppHoist: { hip: [-2, -84], ln: 4, hd: -10, hF: [26, -52], hB: [-24, 10], fF: [30, 0], fB: [-32, 0], glow: 1 },
  ppHoistJolt: { hip: [-6, -82], ln: 0, hd: -6, hF: [18, -58], hB: [-28, 4], fF: [34, 0], fB: [-36, 0], glow: 1 },
  // chute baixo, joelho erguido e o pisão que aciona a gangorra
  ppLowKick: { hip: [-2, -66], ln: 18, hd: -6, hF: [30, 6], hB: [-6, 26], fF: [86, -14], fB: [-36, 0] },
  ppKneeUp: { hip: [0, -88], ln: -4, hd: 0, hF: [30, -30], hB: [-16, 14], fF: [22, -50], fB: [-24, 0] },
  ppStomp: { hip: [4, -78], ln: 12, hd: 8, hF: [30, -30], hB: [-14, 16], fF: [30, 0], fB: [-30, 0] },
  ppAxeLow: { hip: [12, -86], ln: 22, hd: 10, hF: [24, -24], hB: [-8, -10], fF: [84, -62], fB: [-14, -36], glow: 0.8 },
  ppCStompDown: { hip: [0, -88], ln: 6, hd: 12, hF: [28, -38], hB: [-14, -20], fF: [16, 10], fB: [-12, 4] },
}));

const PC_FEET = [PP_LEG, PP_HEEL];

// trapézio nos fios por cima do oponente (quadros f0..f0+n-1, altura h): aterrissa do outro lado,
// a `gap` dele, e vira para ele; encurralado na parede, volta do mesmo lado
function ppVault(M, F, O, f, f0, n, h, gap) {
  if (f === f0) {
    const side = O.x >= F.x ? 1 : -1, lim = ARENA.half - ARENA.wallPad;
    let x1 = O.x + side * gap;
    if (Math.abs(x1) > lim - 4) x1 = O.x - side * gap;
    F.ppArc = { x0: F.x, x1 };
  }
  const V = F.ppArc;
  if (!V || f < f0 || f >= f0 + n) return;
  const u = (f - f0 + 1) / n;
  const g = statsOf(F).gravity * F.grav;
  F.vx = (lerp(V.x0, V.x1, Ease.sine(u)) - F.x) / DT;
  F.vy = (-h * 4 * u * (1 - u) - F.y) / DT - g * DT;
  if (f === f0 + n - 1) { F.face = sgn(O.x - V.x1) || F.face; F.ppArc = null; }
}

Object.assign(MOVES.puppeteer, {
  // ---------- leve → : avanço ----------
  // ---------- leve → : avanço ----------
  // o boneco soca de novo, deslizando atrás do empurrão
  LF2: {
    name: 'Segundo Passo', s: 6, a: 3, r: 15,
    anim: [[0, 'ppStep'], [2, { p: 'ppStepW', gh: 0.3 }, 'o'], [6, { p: 'ppStep', hip: [26, -66], hF: [62, -18], pl: 130, gh: 0.8 }, 'snap'], [9, { p: 'ppStep', gh: 0.3 }], [16, { p: 'ppStep', hip: [14, -72], pl: 80, pa: 40, aux: 0, gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 3, seg: PP_REACH, pad: 22, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'puppet', sfx: 'wood' }],
    ev: [[2, 'ppStepDust']],
  },
  // desfile das marionetes: o boneco pula por cima do oponente e caminha de costas à frente dele; o
  // titereiro avança empurrando e o boneco segura — o oponente vai carregado entre os dois corpos —,
  // o boneco salta de volta para o lado do titereiro e os dois empurram juntos (quica na parede)
  LCF: ppMove({
    name: 'Desfile das Marionetes', s: 3, a: 31, r: 18, multi: true,
    anim: [
      [0, 'ppStep'], [1, { p: 'ppJabW', gh: 0.2 }, 'o'], [3, { p: 'ppJab', hF: [50, -18], gh: 0.7 }, 'snap'],
      [6, { p: 'ppConductA', gh: 0.2 }, 'o'], [10, { p: 'ppWhipW', gh: 0.2 }, 'o'], [12, { p: 'ppWhip', gh: 0.8 }, 'snap'], [15, { p: 'ppConductB' }, 'o'],
      [17, { p: 'ppWhipW', gh: 0.2 }, 'o'], [19, { p: 'ppWhip', gh: 0.8 }, 'snap'], [22, { p: 'ppConductA' }, 'o'],
      [27, { p: 'ppChargeW', pl: 0, aux: 0, glow: 1, gh: 0.2 }, 'o'], [32, { p: 'ppShove', gh: 1 }, 'snap'], [38, { p: 'ppShove', gh: 0.4 }], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 150], [5, 120], [8, 140], [24, 140], [26, 0], [30, 0], [31, 320], [34, 0]],
    script(M, F, O, f) {
      if (f === 1) F.ppS = ppSide(F, O);
      if (f === 4) ppThrowDoll(M, F, O, ppBehind(F, O, 66), -PP_DOLL_HIP, 5, 110, PP_MODE.stand, { fly: PP_MODE.star });
      const P = ppDollOf(M, F);
      if (!P || P.fl) return;
      if (f < 25) { const k = (f >= 15 && f <= 17) || (f >= 22 && f <= 24); ppFollow(P, O, F.ppS * (k ? 46 : 64), -PP_DOLL_HIP); ppDollMode(P, k ? PP_MODE.punch : PP_MODE.stand); }
      if (f === 25) ppThrowDoll(M, F, O, F.x + F.ppS * 40, -PP_DOLL_HIP, 6, 150, PP_MODE.crouch, { fly: PP_MODE.star });
      if (f >= 32 && f < 37) { ppFollow(P, F, F.ppS * 50, -PP_DOLL_HIP - 8, 0.6); ppDollMode(P, PP_MODE.punch); }
      if (f === 37) ppDollMode(P, PP_MODE.stand);
      if (f === 44) ppRecallDoll(M, F);
    },
    hits: [
      { f: 3, n: 2, seg: PP_REACH, pad: 20, dmg: 18, stun: 22, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'puppet', sfx: 'wood' },
      { f: 12, n: 2, seg: ['sh', 'eF', 'hF'], pad: 26, dmg: 16, stun: 22, bstun: 9, kb: [420, 0], stop: 3, h: 'mid', fx: 'puppetString', sfx: 'strings' },
      { f: 19, n: 2, seg: ['sh', 'eF', 'hF'], pad: 26, dmg: 16, stun: 22, bstun: 9, kb: [420, 0], stop: 3, h: 'mid', fx: 'puppetString', sfx: 'strings' },
      { f: 32, n: 3, seg: [['sh', 'eF', 'hF'], ['hB']], pad: 26, dmg: 20, stun: 30, bstun: 12, kb: [200, 0], stop: 4, h: 'mid', fx: 'puppet', sfx: 'wood' },
    ],
    dh: [
      { f: 15, n: 3, pd: 'F', w: 64, dmg: 14, stun: 22, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'puppet', sfx: 'wood', back: true },
      { f: 22, n: 3, pd: 'F', w: 64, dmg: 14, stun: 22, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'puppet', sfx: 'wood', back: true },
      { f: 33, n: 4, pd: 'fwd', dmg: 32, stun: 34, bstun: 16, kb: [1050, -240], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'puppetHuge', sfx: 'woodHit', big: 2 },
    ],
    ev: [[4, 'ppTrail'], [25, 'ppTrail'], [33, 'ppBurst']],
    cancel: ['X'], cw: [34, 46],
  }),

  // ---------- leve ↓ : rasteira ----------
  // ---------- leve ↓ : rasteira ----------
  // o boneco sobe por cima e desce estalando nas canelas de novo
  LD2: {
    name: 'Fio nas Canelas', s: 6, a: 3, r: 15,
    anim: [[0, 'ppLow'], [3, { p: 'ppLowW', pl: 90, pa: -100, aux: 2, gh: 0.3 }, 'o'], [6, { p: 'ppLow', pa: 20, gh: 0.8 }, 'snap'], [9, { p: 'ppLow', gh: 0.3 }], [16, { p: 'ppLow', hip: [0, -54], pl: 90, pa: 70, aux: 0, gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: PP_REACH, pad: 20, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'puppet', sfx: 'wood' }],
    ev: [[4, 'ppTrail']],
  },
  // fio-armadilha: o boneco corre rente ao chão para trás do oponente e o fio entre os dois corpos
  // estica nas canelas; a cruz sobe e o fio levanta o oponente; o boneco salta acima dele e desce como
  // martelo, cravando-o no palco (quica)
  LCD: ppMove({
    name: 'Fio-Armadilha', s: 3, a: 28, r: 20, multi: true,
    anim: [
      [0, 'ppLow'], [1, { p: 'ppLowW', gh: 0.2 }, 'o'], [3, { p: 'ppLow', gh: 0.8 }, 'snap'], [6, { p: 'ppLeaveW' }, 'o'],
      [10, { p: 'ppWireYank', hF: [34, 10], glow: 0.6 }, 'o'], [12, { p: 'ppWireYank', hF: [30, -10], glow: 1, gh: 0.6 }, 'snap'], [15, { p: 'ppWireYank', hF: [30, -20] }, 'o'],
      [18, { p: 'ppHoist', glow: 1, gh: 0.6 }, 'snap'], [22, { p: 'ppConductA', glow: 1 }, 'o'], [27, { p: 'ppHammer', pl: 0, aux: 0, hF: [44, 10], glow: 1, gh: 0.8 }, 'snap'],
      [34, { p: 'ppHammer', pl: 0, aux: 0, glow: 0.4 }], [51, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 150], [4, 0]],
    script(M, F, O, f) {
      if (f === 1) F.ppS = ppSide(F, O);
      if (f === 4) ppThrowDoll(M, F, O, ppBehind(F, O, 72), -PP_DOLL_HIP, 6, 24, PP_MODE.crouch, { fly: PP_MODE.dive });
      const P = ppDollOf(M, F);
      if (!P || P.fl) return;
      if (f > 10 && f < 21) ppFollow(P, O, F.ppS * 72, -PP_DOLL_HIP, 0.3);
      if (f === 21) ppThrowDoll(M, F, O, O.x + F.ppS * 8, Math.min(-220, O.y - 240), 5, 30, PP_MODE.dive, { fly: PP_MODE.star });
      if (f === 26) ppThrowDoll(M, F, O, O.x, Math.min(-PP_DOLL_HIP, O.y - 70), 3, 0, PP_MODE.dive, { fly: PP_MODE.dive });
      if (f === 30) ppThrowDoll(M, F, O, P.x + F.ppS * 24, -PP_DOLL_HIP, 6, 40, PP_MODE.stand);
      if (f === 44) ppRecallDoll(M, F);
    },
    hits: [{ f: 3, n: 2, seg: PP_REACH, pad: 20, dmg: 24, stun: 24, bstun: 9, kb: [40, 0], stop: 3, h: 'low', fx: 'puppet', sfx: 'wood' }],
    dh: [
      { f: 12, n: 3, at: 'wire', top: -64, pd: 'out', dmg: 22, stun: 28, bstun: 10, kb: [0, -460], akb: [0, -460], stop: 4, h: 'low', fx: 'puppetString', sfx: 'strings' },
      { f: 18, n: 3, at: 'O', pd: 'out', dmg: 22, stun: 28, bstun: 10, kb: [0, -520], akb: [0, -520], stop: 4, h: 'mid', fx: 'puppetString', sfx: 'strings' },
      { f: 27, n: 4, pd: 'out', w: 56, dmg: 52, stun: 34, bstun: 16, kb: [60, 950], akb: [60, 1000], gb: true, stop: 10, h: 'high', fx: 'puppetHuge', sfx: 'woodHit', big: 2 },
    ],
    ev: [[12, 'ppWire'], [18, 'ppWireUp'], [27, 'ppStageQuake']],
    cancel: ['X'], cw: [28, 44],
  }),

  // ---------- leve ↑ : lançador ----------
  // o boneco sobe estalando pela frente e leva o oponente mais alto (o titereiro fica no palco)
  LU2: {
    name: 'Fio que Ergue', s: 6, a: 4, r: 18,
    anim: [[0, 'ppUpHigh'], [2, { p: 'ppUpW', gh: 0.2 }, 'o'], [6, { p: 'ppRise2', pl: 170, pa: -60, gh: 0.8 }, 'snap'], [10, { p: 'ppRise2', gh: 0.3 }], [16, { p: 'ppRise2', pl: 90, pa: 40, aux: 0, gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [2, 240], [7, 0]],
    hits: [{ f: 6, n: 4, seg: PP_DOLL, pad: 30, dmg: 30, stun: 28, bstun: 12, kb: [40, -700], akb: [40, -720], stop: 4, h: 'mid', fx: 'puppet', sfx: 'wood' }],
    ev: [[6, 'ppRiseThreads']],
  },
  // marionete viva: o boneco lança o oponente e os fios da cruz se prendem nos pulsos dele: o titereiro
  // o ergue e o sacode como marionete (flutua nos fios), o boneco salta de baixo e o último puxão o
  // arremessa bem alto
  LCU: ppMove({
    name: 'Marionete Viva', s: 3, a: 30, r: 20, multi: true,
    anim: [
      [0, 'ppRise2'], [1, { p: 'ppUpW', gh: 0.2 }, 'o'], [3, { p: 'ppUpHigh', pl: 160, pa: -70, gh: 0.8 }, 'snap'], [6, { p: 'ppHoist', glow: 1 }, 'o'],
      [10, { p: 'ppHoistJolt', glow: 1, gh: 0.4 }, 'snap'], [13, { p: 'ppHoist', glow: 1 }, 'o'], [16, { p: 'ppHoistJolt', glow: 1, gh: 0.4 }, 'snap'],
      [19, { p: 'ppConductA', glow: 1 }, 'o'], [24, { p: 'ppConductB', glow: 1, gh: 0.3 }, 'snap'], [28, { p: 'ppSwapPull', glow: 1 }, 'o'],
      [31, { p: 'ppXCall', glow: 1, gh: 1 }, 'snap'], [38, { p: 'ppXCall', glow: 0.5 }], [53, 'ready', 'sine'],
    ],
    script(M, F, O, f) {
      if (f === 1) F.ppS = ppSide(F, O);
      if (f === 5) ppThrowDoll(M, F, O, O.x + F.ppS * 16, -PP_DOLL_HIP, 6, 40, PP_MODE.stand);
      const P = ppDollOf(M, F);
      if (!P || P.fl) return;
      if (f > 11 && f < 22) ppFollow(P, O, F.ppS * 16, -PP_DOLL_HIP, 0.3);
      if (f === 22) ppThrowDoll(M, F, O, O.x + F.ppS * 10, O.y - 70, 4, 0, PP_MODE.punch, { fly: PP_MODE.punch });
      if (f === 28) ppThrowDoll(M, F, O, P.x, -PP_DOLL_HIP, 10, 0, PP_MODE.stand);
      if (f === 46) ppRecallDoll(M, F);
    },
    hits: [{ f: 3, n: 3, seg: PP_DOLL, pad: 32, dmg: 22, stun: 28, bstun: 10, kb: [40, -600], akb: [40, -560], stop: 4, h: 'mid', fx: 'puppet', sfx: 'wood', floaty: 0.55 }],
    dh: [
      { f: 10, n: 3, at: 'O', pd: 'F', dmg: 18, stun: 28, bstun: 10, kb: [30, -480], akb: [30, -480], stop: 4, h: 'mid', fx: 'puppetString', sfx: 'strings', floaty: 0.55 },
      { f: 16, n: 3, at: 'O', pd: 'F', dmg: 18, stun: 28, bstun: 10, kb: [30, -480], akb: [30, -480], stop: 4, h: 'mid', fx: 'puppetString', sfx: 'strings', floaty: 0.55 },
      { f: 24, n: 4, pd: 'out', w: 54, dmg: 24, stun: 30, bstun: 10, kb: [30, -520], akb: [30, -520], stop: 5, h: 'mid', fx: 'puppetBig', sfx: 'woodHit' },
      { f: 31, n: 3, at: 'O', pd: 'out', dmg: 40, stun: 36, bstun: 16, kb: [80, -1250], akb: [80, -1250], stop: 10, h: 'mid', fx: 'puppetHuge', sfx: 'strings', big: 2 },
    ],
    ev: [[4, 'ppHoist'], [31, 'ppBurst']],
    cancel: ['X'], cw: [32, 48],
  }),

  // ---------- leve ← : contra-giro ----------
  // ---------- leve ← : contra-giro ----------
  // gira o corpo e os fios descem por cima do pescoço do oponente, puxando-o de volta
  LB2: {
    name: 'Fio que Puxa', s: 8, a: 4, r: 17,
    anim: [[0, 'ppHopBack'], [2, { p: 'ppBackhandW', turn: 0.15 }, 'o'], [5, { p: 'ppBackhand', turn: 0.85, gh: 0.6 }, 'i2'], [8, { p: 'ppCHookPull', turn: 2, gh: 0.8 }, 'o'], [11, { p: 'ppCHookPull', turn: 2, gh: 0.3 }], [15, { p: 'ppYank', turn: 2, gh: 0.5 }, 'o'], [29, { p: 'ready', turn: 2, gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [8, 140], [10, 0]],
    hits: [{ f: 8, n: 4, seg: PP_REACH, pad: 22, dmg: 30, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'puppetString', sfx: 'strings' }],
    ev: [[3, 'ppTrail']],
  },
  // troca de palco: o boneco pula por cima do oponente e o puxa pelas costas; pelos fios o titereiro e
  // o boneco trocam de lugar (o titereiro passa para o outro lado), o boneco puxa de novo e a cruz
  // arremessa o oponente para longe do novo lado (o boneco salta para fora do caminho)
  LCB: ppMove({
    name: 'Troca de Palco', s: 3, a: 27, r: 18, multi: true,
    anim: [
      [0, 'ppCHookPull'], [1, { p: 'ppJabW', gh: 0.2 }, 'o'], [3, { p: 'ppJab', pl: 110, gh: 0.8 }, 'snap'], [6, { p: 'ppConductA' }, 'o'],
      [11, { p: 'ppSwapPull', glow: 1, gh: 0.4 }, 'o'], [15, { p: 'ppSwapPull', glow: 1 }], [17, { p: 'ppWhipW', gh: 0.3 }, 'o'], [19, { p: 'ppWhip', gh: 0.8 }, 'snap'],
      [22, { p: 'ppConductB' }, 'o'], [27, { p: 'ppWhipW', hF: [-14, -48], glow: 1 }, 'o'], [30, { p: 'ppWhip', hF: [62, -24], glow: 1, gh: 1 }, 'snap'], [36, { p: 'ppWhip', gh: 0.4 }], [48, 'ready', 'sine'],
    ],
    noPush: [13, 19],
    script(M, F, O, f) {
      if (f === 1) F.ppS = ppSide(F, O);
      if (f === 4) ppThrowDoll(M, F, O, ppBehind(F, O, 76), -PP_DOLL_HIP, 6, 120, PP_MODE.stand, { fly: PP_MODE.star });
      const P = ppDollOf(M, F);
      if (!P || P.fl) return;
      if (f > 9 && f < 16) { const k = f >= 11 && f <= 13; ppFollow(P, O, F.ppS * (k ? 48 : 72), -PP_DOLL_HIP); ppDollMode(P, k ? PP_MODE.punch : PP_MODE.stand); }
      if (f === 16) { ppSwap(M, F, O, P); F.ppS = ppSide(F, O); }
      if (f > 16 && f < 27) { const k = f >= 23 && f <= 25; ppFollow(P, O, F.ppS * (k ? 48 : 70), -PP_DOLL_HIP); ppDollMode(P, k ? PP_MODE.punch : PP_MODE.stand); }
      if (f === 27) ppThrowDoll(M, F, O, P.x + F.ppS * 70, -PP_DOLL_HIP, 7, 170, PP_MODE.stand, { fly: PP_MODE.star });
      if (f === 42) ppRecallDoll(M, F);
    },
    hits: [
      { f: 3, n: 2, seg: PP_REACH, pad: 22, dmg: 20, stun: 30, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'puppet', sfx: 'wood' },
      { f: 19, n: 2, seg: ['sh', 'eF', 'hF'], pad: 26, dmg: 18, stun: 24, bstun: 10, kb: [80, 0], stop: 4, h: 'mid', fx: 'puppetString', sfx: 'strings' },
      { f: 30, n: 4, seg: ['sh', 'eF', 'hF'], pad: 28, dmg: 44, stun: 34, bstun: 16, kb: [960, -240], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'puppetHuge', sfx: 'woodHit', big: 2 },
    ],
    dh: [
      { f: 11, n: 3, pd: 'F', dmg: 20, stun: 28, bstun: 10, kb: [200, 0], pullTo: 96, stop: 4, h: 'mid', fx: 'puppet', sfx: 'wood', back: true, w: 64 },
      { f: 23, n: 3, pd: 'F', dmg: 18, stun: 28, bstun: 10, kb: [200, 0], pullTo: 94, stop: 4, h: 'mid', fx: 'puppet', sfx: 'wood', back: true, w: 64 },
    ],
    ev: [[4, 'ppSwing'], [27, 'ppTrail']],
    cancel: ['X'], cw: [31, 42],
  }),

  // ---------- chute parado ----------
  // ---------- chute parado ----------
  // troca a perna e solta o chute de trás, entrando
  K2: {
    name: 'Chute Trocado', s: 7, a: 4, r: 17,
    anim: [[0, 'ppKick'], [3, { p: 'ppKickW', fB: [20, -40], fF: [30, 0] }, 'o'], [7, { p: 'ppCSwitchKick', gh: 0.7 }, 'snap'], [11, { p: 'ppCSwitchKick', gh: 0.3 }], [18, { p: 'ppKickW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: PP_HEEL, pad: 20, dmg: 40, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'hit', sfx: 'K' }],
  },
  // dueto de chutes: o boneco desce da cruz e fica ao lado do titereiro; os dois chutam em coro (baixo,
  // meio, alto — o boneco um instante depois, como eco) e no fim o titereiro chuta o próprio boneco,
  // que voa como bola de madeira e arremessa o oponente (quica na parede)
  KC: ppMove({
    name: 'Dueto de Chutes', s: 3, a: 28, r: 20, multi: true,
    anim: [
      [0, 'ppCSwitchKick'], [2, { p: 'ppChamber' }, 'o'], [4, { p: 'ppLowKick', gh: 0.7 }, 'snap'], [8, { p: 'ppChamber' }, 'o'], [11, { p: 'ppKick', gh: 0.7 }, 'snap'],
      [15, { p: 'ppChamber', fF: [34, -70] }, 'o'], [18, { p: 'ppCRoundKick', gh: 0.8 }, 'snap'], [21, { p: 'ppChamber' }, 'o'],
      [24, { p: 'ppKick', fF: [96, -40], glow: 1, gh: 1 }, 'snap'], [30, { p: 'ppKick', gh: 0.4 }], [38, { p: 'ppKickW', gh: 0 }, 'o'], [51, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 110], [20, 110], [22, 0]],
    script(M, F, O, f) {
      if (f === 1) { F.ppS = ppSide(F, O); ppThrowDoll(M, F, O, F.x + F.ppS * 44, -PP_DOLL_HIP, 3, 20, PP_MODE.stand, { fly: PP_MODE.hang }); }
      const P = ppDollOf(M, F);
      if (!P || P.fl) return;
      if (f < 21) { const k = (f >= 5 && f <= 7) || (f >= 12 && f <= 14) || (f >= 19 && f <= 20); ppFollow(P, F, F.ppS * (k ? 54 : 44), -PP_DOLL_HIP, 0.6); ppDollMode(P, k ? PP_MODE.kick : PP_MODE.stand); }
      if (f === 21) { ppFollow(P, F, F.ppS * 34, -64, 0.6); ppDollMode(P, PP_MODE.crouch); }
      if (f === 24) ppThrowDoll(M, F, O, ppBehind(F, O, 40), -110, 4, 0, PP_MODE.dive, { fly: PP_MODE.dive });
      if (f === 29) ppThrowDoll(M, F, O, P.x + F.ppS * 60, -PP_DOLL_HIP, 8, 60, PP_MODE.stand);
      if (f === 44) ppRecallDoll(M, F);
    },
    hits: [
      { f: 4, n: 3, seg: PP_LEG, pad: 20, dmg: 15, stun: 22, bstun: 10, kb: [60, 0], stop: 3, h: 'low', fx: 'hit', sfx: 'K' },
      { f: 11, n: 3, seg: ['hip', 'kF', 'fF'], pad: 20, dmg: 15, stun: 22, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 18, n: 3, seg: PP_LEG, pad: 20, dmg: 15, stun: 24, bstun: 10, kb: [60, 0], stop: 3, h: 'high', fx: 'hit', sfx: 'K' },
    ],
    dh: [
      { f: 5, n: 3, pd: 'out', dmg: 13, stun: 22, bstun: 10, kb: [60, 0], stop: 3, h: 'low', fx: 'puppet', sfx: 'wood' },
      { f: 12, n: 3, pd: 'out', dmg: 13, stun: 22, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'puppet', sfx: 'wood' },
      { f: 19, n: 3, pd: 'out', dmg: 13, stun: 26, bstun: 10, kb: [60, 0], stop: 3, h: 'high', fx: 'puppet', sfx: 'wood' },
      { f: 25, n: 4, pd: 'out', w: 54, dmg: 54, stun: 34, bstun: 16, kb: [900, -560], akb: [900, -560], wb: true, stop: 10, h: 'mid', fx: 'puppetHuge', sfx: 'woodHit', big: 2 },
    ],
    ev: [[24, 'ppBurst']],
    cancel: ['X'], cw: [26, 44],
  }),

  // ---------- chute → : avanço ----------
  // ---------- chute → : avanço ----------
  // o boneco crava à frente e os fios puxam o titereiro num voo com os dois pés
  KF2: {
    name: 'Chute Deslizante', s: 7, a: 5, r: 18,
    anim: [[0, 'ppSideKick'], [3, { p: 'ppCVaultKickW', gh: 0.3 }, 'o'], [7, { p: 'ppCFlyKick', gh: 0.8 }, 'snap'], [12, { p: 'ppCFlyKick', gh: 0.3 }], [19, { p: 'ppLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 780], [10, 520], [14, 0]],
    impulse: [[4, -420]],
    hits: [{ f: 7, n: 5, seg: PC_FEET, pad: 22, dmg: 42, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'mid', fx: 'hit', sfx: 'K' }],
    ev: [[3, 'ppStepDust']],
  },
  // trampolim de madeira: chute, o boneco se agacha à frente e o titereiro pisa nas costas dele, que o
  // catapulta num chute voador; o boneco corre rente ao chão e chuta as canelas, se encolhe e o
  // titereiro aterrissa com o chute lateral que arremessa (quica na parede)
  KCF: ppMove({
    name: 'Trampolim de Madeira', s: 4, a: 28, r: 20, multi: true,
    anim: [
      [0, 'ppSideKick'], [2, { p: 'ppKickW', gh: 0.2 }, 'o'], [4, { p: 'ppKick', gh: 0.7 }, 'snap'], [7, { p: 'ppCrouch', gh: 0.2 }, 'o'], [9, { p: 'ppTuck', gh: 0.6 }, 'o'],
      [12, { p: 'ppCFlyKick', gh: 1 }, 'snap'], [17, { p: 'ppCFlyKick', gh: 0.5 }], [21, { p: 'ppTuck', gh: 0.2 }, 'o'], [26, { p: 'ppLand' }, 'o'],
      [28, { p: 'ppCraneW', glow: 1 }, 'o'], [31, { p: 'ppSideKick', glow: 1, gh: 1 }, 'snap'], [37, { p: 'ppSideKick', gh: 0.4 }], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 180], [6, 0], [8, 280], [22, 200], [26, 0], [29, 0], [30, 420], [33, 0]],
    impulse: [[8, -520]],
    script(M, F, O, f) {
      if (f === 1) F.ppS = ppSide(F, O);
      if (f === 5) ppThrowDoll(M, F, O, F.x + F.ppS * 30, -PP_DOLL_HIP, 3, 10, PP_MODE.crouch, { fly: PP_MODE.hang });
      const P = ppDollOf(M, F);
      if (!P || P.fl) return;
      if (f === 8) ppDollMode(P, PP_MODE.star);
      if (f === 18) ppThrowDoll(M, F, O, O.x - F.ppS * 44, -PP_DOLL_HIP, 4, 0, PP_MODE.kick, { fly: PP_MODE.dive });
      if (f > 22 && f < 26) ppFollow(P, O, -F.ppS * 44, -PP_DOLL_HIP, 0.5);
      if (f === 26) ppDollMode(P, PP_MODE.crouch);
      if (f === 44) ppRecallDoll(M, F);
    },
    hits: [
      { f: 4, n: 3, seg: PP_LEG, pad: 20, dmg: 24, stun: 22, bstun: 10, kb: [120, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 12, n: 5, seg: PC_FEET, pad: 22, dmg: 28, stun: 26, bstun: 10, kb: [200, 0], akb: [200, -200], stop: 5, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 31, n: 5, seg: ['hip', 'kF', 'fF'], pad: 22, dmg: 54, stun: 34, bstun: 16, kb: [1050, -240], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'puppetHuge', sfx: 'K', big: 2 },
    ],
    dh: [{ f: 20, n: 5, pd: 'out', w: 54, dmg: 24, stun: 28, bstun: 10, kb: [80, 0], stop: 4, h: 'low', fx: 'puppet', sfx: 'wood' }],
    ev: [[8, 'ppStepDust'], [20, 'ppSweepDust']],
    cancel: ['X'], cw: [32, 46],
  }),

  // ---------- chute ↓ : rasteira ----------
  // ---------- chute ↓ : rasteira ----------
  // agachado, o pé sobe como pá e levanta de novo quem a rasteira derrubou
  KD2: {
    name: 'Pá do Palco', s: 5, a: 4, r: 17,
    anim: [[0, 'ppSweep'], [2, { p: 'ppCScoopW', gh: 0.2 }, 'o'], [5, { p: 'ppCScoopKick', gh: 0.8 }, 'snap'], [9, { p: 'ppCScoopKick', gh: 0.3 }], [16, { p: 'ppCScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: PP_LEG, pad: 22, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'hit', sfx: 'K' }],
  },
  // gangorra: chute baixo, o boneco se agacha atrás do oponente; o pisão do titereiro faz o boneco
  // saltar como a outra ponta de uma gangorra e o oponente sobe; o machado o desce, o boneco o chuta de
  // volta para cima e o machado do alto o crava no palco (quica)
  KCD: ppMove({
    name: 'Gangorra', s: 4, a: 29, r: 20, multi: true,
    anim: [
      [0, 'ppCScoopKick'], [2, { p: 'ppCScoopW', gh: 0.2 }, 'o'], [4, { p: 'ppLowKick', gh: 0.8 }, 'snap'], [7, { p: 'ppConductB' }, 'o'], [10, { p: 'ppKneeUp' }, 'o'],
      [13, { p: 'ppStomp', gh: 0.8 }, 'snap'], [16, { p: 'ppCAxeUp', gh: 0.3 }, 'o'], [20, { p: 'ppAxeLow', gh: 0.9 }, 'snap'], [23, { p: 'ppKneeUp' }, 'o'],
      [25, { p: 'ppStomp', gh: 0.6 }, 'snap'], [27, { p: 'ppTuck', gh: 0.2 }, 'o'], [29, { p: 'ppCAxeUp', glow: 1 }, 'o'], [33, { p: 'ppAxeLow', glow: 1, gh: 1 }, 'snap'],
      [39, { p: 'ppCAxeDown', gh: 0.4 }], [44, { p: 'ppLand' }, 'o'], [53, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 160], [6, 0], [26, 0], [27, 180], [33, 60], [36, 0]],
    impulse: [[27, -640]],
    script(M, F, O, f) {
      if (f === 1) F.ppS = ppSide(F, O);
      if (f === 5) ppThrowDoll(M, F, O, ppBehind(F, O, 56), -PP_DOLL_HIP, 5, 40, PP_MODE.crouch, { fly: PP_MODE.dive });
      const P = ppDollOf(M, F);
      if (!P || P.fl) return;
      if (f > 10 && f < 36) ppFollow(P, O, F.ppS * 40, -PP_DOLL_HIP, 0.35);
      if (f === 13) ppDollMode(P, PP_MODE.star);
      if (f === 16) ppDollMode(P, PP_MODE.crouch);
      if (f === 23) ppDollMode(P, PP_MODE.kick);
      if (f === 28) ppDollMode(P, PP_MODE.stand);
      if (f === 46) ppRecallDoll(M, F);
    },
    hits: [
      { f: 4, n: 3, seg: PP_LEG, pad: 22, dmg: 26, stun: 24, bstun: 10, kb: [40, 0], stop: 4, h: 'low', fx: 'hit', sfx: 'K' },
      { f: 20, n: 4, seg: PP_LEG, pad: 30, dmg: 24, stun: 26, bstun: 10, kb: [0, 500], akb: [0, 520], stop: 4, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 33, n: 6, seg: PP_LEG, pad: 30, dmg: 52, stun: 34, bstun: 16, kb: [60, 1000], akb: [60, 1000], gb: true, stop: 10, h: 'high', fx: 'puppetHuge', sfx: 'K', big: 2 },
    ],
    dh: [
      { f: 13, n: 4, pd: 'out', w: 60, dmg: 24, stun: 28, bstun: 10, kb: [0, -560], akb: [0, -560], stop: 4, h: 'mid', fx: 'puppetBig', sfx: 'woodHit' },
      { f: 24, n: 4, pd: 'out', w: 60, dmg: 22, stun: 30, bstun: 10, kb: [0, -520], akb: [0, -540], stop: 4, h: 'mid', fx: 'puppet', sfx: 'wood' },
    ],
    ev: [[13, 'ppStepDust'], [25, 'ppStepDust'], [33, 'ppStageQuake']],
    cancel: ['X'], cw: [34, 48],
  }),

  // ---------- chute ↑ : lançador ----------
  // ---------- chute ↑ : lançador ----------
  // pula e sobe atrás do lançado com o pé para cima
  KU2: {
    name: 'Subida do Titereiro', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'ppCrescent'], [2, { p: 'ppTuck', gh: 0.3 }, 'o'], [6, { p: 'ppCAirKickUp', gh: 0.8 }, 'snap'], [10, { p: 'ppCAirKickUp', gh: 0.3 }], [18, { p: 'ppFall', gh: 0 }, 'o'], [28, 'ppFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: PP_LEG, pad: 24, dmg: 40, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'hit', sfx: 'K' }],
    ev: [[2, 'ppStepDust']],
  },
  // trapézio de fios: o crescente lança, o boneco fica de pé embaixo do oponente e os fios presos nele
  // puxam o titereiro para o alto como num trapézio; duas tesouras, o boneco salta de baixo e chuta, e o
  // chute duplo lança o oponente bem alto
  KCU: ppMove({
    name: 'Trapézio de Fios', s: 3, a: 27, r: 26, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'ppCrescent'], [1, { p: 'ppKickRiseW', gh: 0.2 }, 'o'], [3, { p: 'ppCrescent', fF: [92, -84], gh: 0.8 }, 'snap'], [6, { p: 'ppSwapPull', glow: 1 }, 'o'],
      [9, { p: 'ppTuck', gh: 0.4 }, 'o'], [12, { p: 'ppCScissorA', gh: 0.8 }, 'snap'], [15, { p: 'ppTuck' }, 'o'], [17, { p: 'ppCScissorB', gh: 0.8 }, 'snap'],
      [20, { p: 'ppCSpread', gh: 0.2 }, 'o'], [24, { p: 'ppCSpread', hd: 12 }], [27, { p: 'ppCDoubleKick', gh: 1, rot: 4 }, 'snap'], [33, { p: 'ppCDoubleKick', gh: 0.5, rot: -24 }],
      [46, { p: 'ppFall', rot: 0, gh: 0 }, 'sine'],
    ],
    script(M, F, O, f) {
      if (f === 1) F.ppS = ppSide(F, O);
      if (f === 4) ppThrowDoll(M, F, O, O.x + F.ppS * 10, -PP_DOLL_HIP, 5, 30, PP_MODE.stand);
      if (f === 8) leapAfter(F, O, -760, 320);
      if (f >= 9 && f <= 28) F.vx = clamp((O.x - F.ppS * 70 - F.x) * 6, -380, 380);
      const P = ppDollOf(M, F);
      if (!P || P.fl) return;
      if (f > 9 && f < 21) ppFollow(P, O, F.ppS * 10, -PP_DOLL_HIP, 0.3);
      if (f === 21) ppThrowDoll(M, F, O, O.x + F.ppS * 14, O.y - 60, 4, 0, PP_MODE.kick, { fly: PP_MODE.kick });
      if (f === 27) ppThrowDoll(M, F, O, P.x, -PP_DOLL_HIP, 10, 0, PP_MODE.stand);
    },
    hits: [
      { f: 3, n: 3, seg: PP_LEG, pad: 22, dmg: 24, stun: 30, bstun: 10, kb: [40, -900], akb: [40, -860], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 12, n: 3, seg: PC_FEET, pad: 24, dmg: 22, stun: 28, kb: [30, -480], akb: [30, -480], stop: 3, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 17, n: 3, seg: PC_FEET, pad: 24, dmg: 22, stun: 28, kb: [30, -480], akb: [30, -480], stop: 3, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 27, n: 5, seg: PC_FEET, pad: 26, dmg: 50, stun: 36, kb: [200, -1200], akb: [200, -1200], stop: 10, h: 'mid', fx: 'puppetHuge', sfx: 'K', big: 2 },
    ],
    dh: [{ f: 23, n: 4, pd: 'out', w: 54, dmg: 22, stun: 30, bstun: 10, kb: [30, -500], akb: [30, -500], stop: 4, h: 'mid', fx: 'puppet', sfx: 'wood' }],
    ev: [[6, 'ppRiseThreads'], [27, 'ppTrail']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'ppStepDust', o: {}, mv: 'KCU' }); },
    cancel: ['X'], cw: [28, 40],
  }),

  // ---------- chute ← : contra-giro ----------
  // ---------- chute ← : contra-giro ----------
  // dispara girando e fisga o oponente com o calcanhar, trazendo-o de volta
  KB2: {
    name: 'Calcanhar que Puxa', s: 6, a: 4, r: 18,
    anim: [[0, { p: 'ppBackKick', turn: 2 }], [3, { p: 'ppChamber', turn: 2.5, gh: 0.4 }, 'i2'], [6, { p: 'ppCHookKick', turn: 3, gh: 0.9 }, 'snap'], [10, { p: 'ppCHookKick', turn: 3.15, gh: 0.3 }], [17, { p: 'ready', turn: 4, gh: 0 }, 'o'], [28, { p: 'ready', turn: 4 }, 'sine']],
    vel: [[0, 0], [2, 960], [7, 360], [10, 0]],
    hits: [{ f: 6, n: 4, seg: PP_HEEL, pad: 22, dmg: 40, stun: 26, bstun: 13, kb: [0, 0], akb: [0, -300], pullTo: 80, stop: 5, h: 'high', fx: 'hit', sfx: 'K' }],
    ev: [[2, 'ppTrail']],
  },
  // salto sobre o boneco: chute que prende, o boneco se agacha à frente e o titereiro pisa nas costas
  // dele e passa por cima do oponente (os dois pés na cabeça dele no alto); do outro lado, o boneco
  // empurra o oponente de volta e o coice giratório o manda embora do novo lado (quica na parede)
  KCB: ppMove({
    name: 'Salto sobre o Boneco', s: 3, a: 30, r: 18, multi: true,
    anim: [
      [0, 'ppCHookKick'], [3, { p: 'ppKick', gh: 0.7 }, 'snap'], [5, { p: 'ppCrouch', gh: 0.2 }, 'o'], [8, { p: 'ppTuck', gh: 0.5 }, 'o'],
      [13, { p: 'ppCStompDown', gh: 1 }, 'snap'], [16, { p: 'ppCStompDown', gh: 0.4 }], [18, { p: 'ppTuck', rot: 180 }, 'o'], [21, { p: 'ppTuck', rot: 330 }],
      [23, { p: 'ppLand', rot: 360, gh: 0 }, 'o'], [26, { p: 'ppConductB', rot: 360 }, 'o'], [28, { p: 'ppChamber', rot: 360, turn: 0.5 }, 'i2'],
      [31, { p: 'ppBackKick', rot: 360, turn: 1, glow: 1, gh: 1 }, 'snap'], [36, { p: 'ppBackKick', rot: 360, turn: 1.15, gh: 0.4 }], [43, { p: 'ready', rot: 360, turn: 2 }, 'o'], [51, { p: 'ready', rot: 360, turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [2, 120], [5, 0], [27, 0], [29, 140], [33, 0]],
    noPush: [5, 24],
    script(M, F, O, f) {
      if (f === 1) F.ppS = ppSide(F, O);
      if (f === 4) ppThrowDoll(M, F, O, F.x + F.ppS * 30, -PP_DOLL_HIP, 3, 0, PP_MODE.crouch, { fly: PP_MODE.hang });
      ppVault(M, F, O, f, 7, 15, 190, 86);
      const P = ppDollOf(M, F);
      if (!P || P.fl) return;
      if (f === 7) ppDollMode(P, PP_MODE.star);
      if (f === 11) ppDollMode(P, PP_MODE.stand);
      if (f >= 22 && f < 29) { const k = f >= 23 && f <= 26; ppFollow(P, O, ppSide(F, O) * (k ? 46 : 66), -PP_DOLL_HIP, 0.6); ppDollMode(P, k ? PP_MODE.kick : PP_MODE.stand); }
      if (f === 29) ppThrowDoll(M, F, O, P.x + ppSide(F, O) * 70, -PP_DOLL_HIP, 6, 140, PP_MODE.crouch, { fly: PP_MODE.star });
      if (f === 44) ppRecallDoll(M, F);
    },
    hits: [
      { f: 3, n: 3, seg: PP_LEG, pad: 20, dmg: 26, stun: 46, bstun: 12, kb: [0, 0], akb: [0, -560], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 13, n: 4, seg: PC_FEET, pad: 22, dmg: 24, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -320], stop: 4, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 31, n: 4, seg: PP_HEEL, pad: 24, dmg: 56, stun: 34, bstun: 16, kb: [1000, -240], akb: [1000, -260], wb: true, stop: 10, h: 'mid', fx: 'puppetHuge', sfx: 'K', big: 2 },
    ],
    dh: [{ f: 24, n: 4, pd: 'F', dmg: 24, stun: 28, bstun: 10, kb: [200, 0], akb: [200, -300], stop: 4, h: 'mid', fx: 'puppet', sfx: 'wood', back: true }],
    ev: [[6, 'ppStepDust'], [13, 'ppStepDust'], [30, 'ppTrail']],
    cancel: ['X'], cw: [32, 46],
  }),
});

// chaves de golpe que trocam o quadril, as mãos ou os pés de uma pose também passam pelo ajuste dos
// membros (ppFitLimbs): no motor 3.0 nenhuma chave deixa perna ou braço totalmente esticados
(function ppFitKeys() {
  const lib = CHAR_DEFS.puppeteer.poses, LIMBS = ['hip', 'hF', 'hB', 'fF', 'fB'];
  const same = (a, b) => a === b || (a && b && a[0] === b[0] && a[1] === b[1]);
  const fitKey = (key) => {
    const spec = key[1];
    if (typeof spec !== 'object' || !spec.p || !LIMBS.some(k => spec[k])) return key;
    const base = lib[spec.p] || POSES[spec.p];
    if (!base) return key;
    const merged = Object.assign({}, base, spec), q = ppFitLimbs(merged), out = Object.assign({}, spec);
    for (const k of LIMBS) if (q[k] && !same(q[k], merged[k])) out[k] = q[k];
    return [key[0], out].concat(key.slice(2));
  };
  for (const id in MOVES.puppeteer) {
    const mv = MOVES.puppeteer[id];
    MOVES.puppeteer[id] = Object.assign({}, mv, { anim: mv.anim.map(fitKey) });
  }
  const anims = CHAR_DEFS.puppeteer.anims;
  for (const a in anims) anims[a] = Object.assign({}, anims[a], { k: anims[a].k.map(fitKey) });
})();

// DOIS CORPOS: os golpes que usam o boneco na mão (a junta `puppet` nos acertos) recolhem o boneco do
// palco quando começam; os que o comandam de longe (ppRemote) e os chutes do titereiro o deixam lá
(function ppRecallSet() {
  const usesDoll = (h) => [].concat(h.j || [], ...(h.seg ? (typeof h.seg[0] === 'string' ? [h.seg] : h.seg) : [])).includes('puppet');
  for (const id in MOVES.puppeteer) {
    const mv = MOVES.puppeteer[id];
    if (!mv.ppRemote && (id === 'X' || (mv.hits || []).some(usesDoll))) PP_RECALL.add(id);
  }
})();
