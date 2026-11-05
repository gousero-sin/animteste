// Mestre das Marionetes — sequências de leve e de chute por direção (etapa 2 e combo fluido de cada
// direção). Leve: a marcha das marionetes termina no boneco arremessado (→); o boneco corre nas
// canelas, levanta e desce como martelo cravando no palco (↓); o boneco gira em roda no ar e desce
// (↑); os fios fisgam o pescoço e o titereiro passa por cima pendurado neles, como num trapézio (←).
// Chute: passos de baile — ciranda de chutes, chute deslizante, pá, machado da marionete, tesoura
// no ar e a volta do teatro por cima do oponente.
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
  // o boneco soca de novo, deslizando atrás do empurrão
  LF2: {
    name: 'Segundo Passo', s: 6, a: 3, r: 15,
    anim: [[0, 'ppStep'], [2, { p: 'ppStepW', gh: 0.3 }, 'o'], [6, { p: 'ppStep', hip: [26, -66], hF: [62, -18], pl: 130, gh: 0.8 }, 'snap'], [9, { p: 'ppStep', gh: 0.3 }], [16, { p: 'ppStep', hip: [14, -72], pl: 80, pa: 40, aux: 0, gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 3, seg: PP_REACH, pad: 22, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'puppet', sfx: 'wood' }],
    ev: [[2, 'ppStepDust']],
  },
  // marcha das marionetes: puxão, pirueta, puxão, pirueta avançando e a investida que arremessa
  LCF: {
    name: 'Marcha das Marionetes', s: 4, a: 27, r: 19, multi: true,
    anim: [
      [0, 'ppStep'], [2, { p: 'ppJabW', gh: 0.2 }, 'o'], [4, { p: 'ppJab', gh: 0.7 }, 'snap'],
      [6, { p: 'ppTwirlW', gh: 0.2 }, 'o'], [8, { p: 'ppTwirl', gh: 0.7 }, 'snap'],
      [10, { p: 'ppJabW', gh: 0.2 }, 'o'], [12, { p: 'ppJab', hF: [52, -20], pl: 110, gh: 0.7 }, 'snap'],
      [14, { p: 'ppTwirlW', gh: 0.2 }, 'o'], [16, { p: 'ppTwirl', hF: [44, -30], pl: 120, pa: -30, gh: 0.7 }, 'snap'],
      [19, { p: 'ppChargeW', gh: 0.3 }, 'o'], [23, { p: 'ppChargeW', hip: [-18, -78] }],
      [25, { p: 'ppCharge', gh: 1 }, 'snap'], [31, { p: 'ppCharge', gh: 0.6 }], [37, { p: 'ppCharge', hip: [18, -72], pl: 140, pa: 30, aux: 0, gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 150], [17, 140], [19, 0], [23, 0], [24, 1100], [29, 700], [32, 100], [34, 0]],
    hits: [
      { f: 4, n: 2, seg: PP_REACH, pad: 20, dmg: 17, stun: 16, bstun: 9, kb: [110, 0], stop: 3, h: 'mid', fx: 'puppet', sfx: 'wood' },
      { f: 8, n: 2, seg: PP_DOLL, pad: 24, dmg: 17, stun: 16, bstun: 9, kb: [110, 0], stop: 3, h: 'mid', fx: 'puppet', sfx: 'wood' },
      { f: 12, n: 2, seg: PP_REACH, pad: 20, dmg: 17, stun: 16, bstun: 9, kb: [110, 0], stop: 3, h: 'mid', fx: 'puppet', sfx: 'wood' },
      { f: 16, n: 2, seg: PP_DOLL, pad: 24, dmg: 17, stun: 24, bstun: 10, kb: [90, 0], stop: 3, h: 'high', fx: 'puppet', sfx: 'wood' },
      { f: 25, n: 6, seg: PP_REACH, pad: 24, dmg: 56, stun: 34, bstun: 16, kb: [1050, -220], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'puppetHuge', sfx: 'woodHit', big: 2 },
    ],
    ev: [[19, 'ppTrail'], [24, 'ppStepDust']],
    cancel: ['X'], cw: [26, 40],
  },

  // ---------- leve ↓ : rasteira ----------
  // o boneco sobe por cima e desce estalando nas canelas de novo
  LD2: {
    name: 'Fio nas Canelas', s: 6, a: 3, r: 15,
    anim: [[0, 'ppLow'], [3, { p: 'ppLowW', pl: 90, pa: -100, aux: 2, gh: 0.3 }, 'o'], [6, { p: 'ppLow', pa: 20, gh: 0.8 }, 'snap'], [9, { p: 'ppLow', gh: 0.3 }], [16, { p: 'ppLow', hip: [0, -54], pl: 90, pa: 70, aux: 0, gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: PP_REACH, pad: 20, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'puppet', sfx: 'wood' }],
    ev: [[4, 'ppTrail']],
  },
  // fio nas canelas, o boneco subindo, chute para o alto e o martelo do alto que crava no palco (quica)
  LCD: {
    name: 'Cortina Final', s: 4, a: 26, r: 22, multi: true,
    anim: [
      [0, 'ppLow'], [2, { p: 'ppLowW', gh: 0.2 }, 'o'], [4, { p: 'ppLow', gh: 0.8 }, 'snap'],
      [7, { p: 'ppLow', hip: [-2, -50] }, 'o'], [9, { p: 'ppRise2', hip: [8, -82], hF: [48, -10], pa: -10, pl: 150, aux: 1, gh: 0.8 }, 'snap'],
      [12, { p: 'ppRise2', pa: -50 }, 'o'], [15, { p: 'ppCKickUp', gh: 0.8 }, 'snap'],
      [19, { p: 'ppHammerW', hip: [-4, -92], glow: 1, gh: 0.2 }, 'o'], [23, { p: 'ppHammerUp', hip: [0, -98], glow: 1 }],
      [26, { p: 'ppHammer', gh: 0.9, glow: 1 }, 'snap'], [34, { p: 'ppHammer', gh: 0 }], [40, { p: 'ppHammer', hip: [10, -64], pl: 90, aux: 0, glow: 0.3 }], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 200], [16, 160], [18, 0], [24, 0], [26, 220], [28, 0]],
    impulse: [[19, -380]],
    hits: [
      { f: 4, n: 2, seg: PP_REACH, pad: 20, dmg: 20, stun: 18, bstun: 9, kb: [70, 0], stop: 3, h: 'low', fx: 'puppet', sfx: 'wood' },
      { f: 9, n: 3, seg: PP_DOLL, pad: 26, dmg: 22, stun: 24, bstun: 10, kb: [50, -440], akb: [50, -420], stop: 4, h: 'mid', fx: 'puppet', sfx: 'wood' },
      { f: 15, n: 3, seg: PP_LEG, pad: 22, dmg: 20, stun: 26, bstun: 10, kb: [40, -600], akb: [40, -600], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 26, n: 4, seg: PP_DOLL, pad: 28, dmg: 52, stun: 34, bstun: 16, kb: [120, 950], akb: [120, 950], kd: true, gb: true, stop: 10, h: 'high', fx: 'puppetHuge', sfx: 'woodHit', big: 2 },
    ],
    ev: [[12, 'ppTrail'], [26, 'ppStageQuake']],
    cancel: ['X'], cw: [27, 40],
  },

  // ---------- leve ↑ : lançador ----------
  // salta atrás do lançado e o boneco estala para cima
  LU2: {
    name: 'Salto do Titereiro', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'ppUpHigh'], [2, { p: 'ppCrouch', gh: 0.2 }, 'o'], [4, { p: 'ppCAirUp', gh: 0.6 }, 'o'], [7, { p: 'ppCAirUp', hF: [46, -36], pa: -66, pl: 140, gh: 0.8 }, 'snap'], [11, { p: 'ppCAirUp', gh: 0.3 }], [20, { p: 'ppFall', gh: 0 }, 'sine'], [30, 'ppFall']],
    // salto curto atrás do lançado; no ar o titereiro alcança o oponente (golpe de chão sofre atrito)
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -780, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 520);
    },
    hits: [{ f: 7, n: 4, seg: PP_REACH, pad: 24, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'puppet', sfx: 'wood' }],
    ev: [[3, 'ppStepDust']],
  },
  // no ar o boneco gira em roda (três golpes subindo junto) e desce cravando o oponente no palco (quica)
  LCU: {
    name: 'Ascensão do Teatro', s: 3, a: 24, r: 16, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'ppCAirUp'], [2, { p: 'ppCAirWheel', pa: -170, gh: 0.4 }, 'o'],
      [5, { pa: -360 }, 'l'], [9, { pa: -720, fF: [30, -40] }, 'l'], [13, { pa: -1080 }, 'l'], [17, { pa: -1260 }, 'l'],
      [19, { p: 'ppPlungeW', hip: [0, -96], glow: 1, gh: 0.2 }, 'o'], [21, { p: 'ppCAirSmash', gh: 1, rot: 12 }, 'snap'],
      [27, { p: 'ppCAirSmash', gh: 0.6, rot: 20 }], [43, { p: 'ppFall', rot: 0, gh: 0 }, 'sine'],
    ],
    impulse: [[2, -760, 60], [21, 1300, 100]],
    hits: [
      { f: 5, n: 2, seg: PP_DOLL, pad: 28, dmg: 20, stun: 26, kb: [30, -420], akb: [30, -460], stop: 3, h: 'mid', fx: 'puppet', sfx: 'wood' },
      { f: 9, n: 2, seg: PP_DOLL, pad: 28, dmg: 20, stun: 26, kb: [30, -420], akb: [30, -460], stop: 3, h: 'mid', fx: 'puppet', sfx: 'wood' },
      { f: 13, n: 2, seg: PP_DOLL, pad: 28, dmg: 20, stun: 28, kb: [30, -420], akb: [30, -420], stop: 3, h: 'mid', fx: 'puppet', sfx: 'wood' },
      { f: 21, n: 6, seg: PP_DOLL, pad: 28, dmg: 58, stun: 34, kb: [140, 1000], akb: [140, 1050], gb: true, stop: 10, h: 'high', fx: 'puppetHuge', sfx: 'woodHit', big: 2 },
    ],
    ev: [[2, 'ppTrail'], [21, 'ppTrail']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'ppStageQuake', o: {}, mv: 'LCU' }); },
    cancel: ['X'], cw: [22, 34],
  },

  // ---------- leve ← : contra-giro ----------
  // gira o corpo e os fios descem por cima do pescoço do oponente, puxando-o de volta
  LB2: {
    name: 'Fio que Puxa', s: 8, a: 4, r: 17,
    anim: [[0, 'ppHopBack'], [2, { p: 'ppBackhandW', turn: 0.15 }, 'o'], [5, { p: 'ppBackhand', turn: 0.85, gh: 0.6 }, 'i2'], [8, { p: 'ppCHookPull', turn: 2, gh: 0.8 }, 'o'], [11, { p: 'ppCHookPull', turn: 2, gh: 0.3 }], [15, { p: 'ppYank', turn: 2, gh: 0.5 }, 'o'], [29, { p: 'ready', turn: 2, gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [8, 140], [10, 0]],
    hits: [{ f: 8, n: 4, seg: PP_REACH, pad: 22, dmg: 30, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'puppetString', sfx: 'strings' }],
    ev: [[3, 'ppTrail']],
  },
  // boneco no estômago, trapézio nos fios por cima do oponente, pouso do outro lado e o boneco que
  // o arremessa para o lado oposto
  LCB: {
    name: 'Troca de Palco', s: 3, a: 31, r: 14, multi: true,
    anim: [
      [0, 'ppCHookPull'], [3, { p: 'ppJab', pl: 120, gh: 0.8 }, 'snap'],
      [6, { p: 'ppCVaultW', gh: 0.3 }, 'o'], [12, { p: 'ppCVaultTop', gh: 0.8 }, 'o'], [16, { p: 'ppCVaultTop', gh: 0.4 }],
      [20, { p: 'ppTuck', gh: 0.2 }, 'o'], [22, { p: 'ppLand', gh: 0 }, 'o'],
      [25, { p: 'ppChargeW', glow: 1, gh: 0.2 }, 'o'], [28, { p: 'ppCharge', pl: 220, glow: 1, gh: 1 }, 'snap'],
      [34, { p: 'ppCharge', gh: 0.5 }], [48, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 120], [5, 0], [24, 0], [26, 200], [30, 0]],
    noPush: [4, 22],
    script(M, F, O, f) { ppVault(M, F, O, f, 6, 16, 180, 92); },
    hits: [
      { f: 3, n: 2, seg: PP_REACH, pad: 22, dmg: 24, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'puppet', sfx: 'wood' },
      { f: 12, n: 4, seg: PP_DOLL, pad: 26, dmg: 28, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -300], stop: 4, h: 'high', fx: 'puppetBig', sfx: 'woodHit' },
      { f: 28, n: 4, seg: PP_REACH, pad: 24, dmg: 62, stun: 34, bstun: 16, kb: [960, -240], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'puppetHuge', sfx: 'woodHit', big: 2 },
    ],
    ev: [[6, 'ppSwing'], [26, 'ppTrail']],
    cancel: ['X'], cw: [29, 42],
  },

  // ---------- chute parado ----------
  // troca a perna e solta o chute de trás, entrando
  K2: {
    name: 'Chute Trocado', s: 7, a: 4, r: 17,
    anim: [[0, 'ppKick'], [3, { p: 'ppKickW', fB: [20, -40], fF: [30, 0] }, 'o'], [7, { p: 'ppCSwitchKick', gh: 0.7 }, 'snap'], [11, { p: 'ppCSwitchKick', gh: 0.3 }], [18, { p: 'ppKickW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: PP_HEEL, pad: 20, dmg: 40, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'hit', sfx: 'K' }],
  },
  // três chutes girando com o boneco voando em volta e o voo com os dois pés (quica na parede)
  KC: {
    name: 'Passos de Baile', s: 4, a: 28, r: 20, multi: true,
    anim: [
      [0, 'ppCSwitchKick'], [3, { p: 'ppChamber', turn: 0 }, 'o'], [6, { p: 'ppCRoundKick', turn: 0, gh: 0.7 }, 'snap'], [9, { p: 'ppChamber', turn: 0.5, gh: 0.3 }, 'i2'],
      [12, { p: 'ppBackKick', turn: 1, gh: 0.7 }, 'snap'], [15, { p: 'ppChamber', turn: 1.5 }, 'i2'], [18, { p: 'ppCRoundKick', turn: 2, gh: 0.7 }, 'snap'],
      [22, { p: 'ppTuck', turn: 2.7, hip: [0, -110], glow: 1 }, 'o'], [26, { p: 'ppCFlyKick', turn: 4, gh: 1 }, 'snap'], [32, { p: 'ppCFlyKick', turn: 4, gh: 0.4 }],
      [40, { p: 'ppLand', turn: 4 }, 'o'], [52, { p: 'ready', turn: 4 }, 'sine'],
    ],
    vel: [[0, 0], [2, 220], [8, 120], [20, 80], [22, 0], [25, 260], [30, 0]],
    impulse: [[22, -520]],
    hits: [
      { f: 6, n: 3, seg: PP_LEG, pad: 20, dmg: 25, stun: 22, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 12, n: 3, seg: PP_HEEL, pad: 20, dmg: 25, stun: 22, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 18, n: 3, seg: PP_LEG, pad: 20, dmg: 25, stun: 26, bstun: 10, kb: [110, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 26, n: 5, seg: PC_FEET, pad: 22, dmg: 60, stun: 34, bstun: 16, kb: [900, -560], akb: [900, -560], wb: true, stop: 10, h: 'mid', fx: 'puppetHuge', sfx: 'K', big: 2 },
    ],
    ev: [[22, 'ppTrail']],
    cancel: ['X'], cw: [27, 44],
  },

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
  // chute frontal, chute da casaca, calcanhar girando e o voo puxado pelos fios que arremessa
  KCF: {
    name: 'Investida do Baile', s: 4, a: 30, r: 18, multi: true,
    anim: [
      [0, 'ppCFlyKick'], [2, { p: 'ppKickW', gh: 0.2 }, 'o'], [5, { p: 'ppKick', gh: 0.7 }, 'snap'],
      [8, { p: 'ppCraneW', gh: 0.2 }, 'o'], [11, { p: 'ppSideKick', gh: 0.7 }, 'snap'],
      [14, { p: 'ppChamber', turn: 0.5, gh: 0.3 }, 'i2'], [17, { p: 'ppBackKick', turn: 1, gh: 0.8 }, 'snap'], [20, { p: 'ready', turn: 2, gh: 0.2 }, 'o'],
      [23, { p: 'ppCVaultKickW', turn: 2, glow: 1 }, 'o'], [27, { p: 'ppCFlyKick', turn: 2, glow: 1, gh: 1 }, 'snap'],
      [33, { p: 'ppCFlyKick', turn: 2, gh: 0.6 }], [40, { p: 'ppLand', turn: 2, gh: 0 }, 'o'], [52, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [2, 200], [20, 170], [22, 0], [25, 0], [26, 1200], [31, 800], [34, 100], [37, 0]],
    impulse: [[26, -380]],
    hits: [
      { f: 5, n: 3, seg: PP_LEG, pad: 20, dmg: 26, stun: 20, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 11, n: 3, seg: ['hip', 'kF', 'fF'], pad: 20, dmg: 26, stun: 20, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 17, n: 3, seg: PP_HEEL, pad: 20, dmg: 26, stun: 26, bstun: 10, kb: [110, 0], stop: 4, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 27, n: 6, seg: PC_FEET, pad: 22, dmg: 60, stun: 34, bstun: 16, kb: [1050, -240], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'puppetHuge', sfx: 'K', big: 2 },
    ],
    ev: [[24, 'ppStepDust']],
    cancel: ['X'], cw: [28, 42],
  },

  // ---------- chute ↓ : rasteira ----------
  // agachado, o pé sobe como pá e levanta de novo quem a rasteira derrubou
  KD2: {
    name: 'Pá do Palco', s: 5, a: 4, r: 17,
    anim: [[0, 'ppSweep'], [2, { p: 'ppCScoopW', gh: 0.2 }, 'o'], [5, { p: 'ppCScoopKick', gh: 0.8 }, 'snap'], [9, { p: 'ppCScoopKick', gh: 0.3 }], [16, { p: 'ppCScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: PP_LEG, pad: 22, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'hit', sfx: 'K' }],
  },
  // três pás mantendo o oponente no ar e o machado de calcanhar que crava
  KCD: {
    name: 'Machado da Marionete', s: 4, a: 26, r: 20, multi: true,
    anim: [
      [0, 'ppCScoopKick'], [2, { p: 'ppCScoopW', gh: 0.2 }, 'o'], [4, { p: 'ppCScoopKick', fF: [96, -54], gh: 0.8 }, 'snap'],
      [7, 'ppCScoopW', 'o'], [10, { p: 'ppCScoopKick', fF: [92, -84], gh: 0.8 }, 'snap'],
      [13, 'ppCScoopW', 'o'], [16, { p: 'ppCScoopKick', hip: [8, -70], fF: [80, -118], gh: 0.8 }, 'snap'],
      [19, { p: 'ppCrouch', gh: 0 }, 'o'], [22, { p: 'ppCAxeUp', glow: 1, gh: 0.3 }, 'o'],
      [27, { p: 'ppCAxeDown', glow: 1, gh: 1 }, 'snap'], [33, { p: 'ppCAxeDown', gh: 0.5 }], [40, { p: 'ppLand', gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 220], [17, 180], [19, 0], [21, 160], [27, 60], [30, 0]],
    impulse: [[21, -780]],
    hits: [
      { f: 4, n: 3, seg: PP_LEG, pad: 22, dmg: 24, stun: 24, bstun: 10, kb: [60, -420], akb: [50, -440], stop: 4, h: 'low', fx: 'hit', sfx: 'K' },
      { f: 10, n: 3, seg: PP_LEG, pad: 22, dmg: 24, stun: 24, bstun: 10, kb: [60, -420], akb: [50, -460], stop: 4, h: 'low', fx: 'hit', sfx: 'K' },
      { f: 16, n: 3, seg: PP_LEG, pad: 22, dmg: 24, stun: 28, bstun: 10, kb: [50, -520], akb: [40, -620], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 27, n: 6, seg: PP_LEG, pad: 24, dmg: 60, stun: 34, bstun: 16, kb: [120, 1000], akb: [120, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'puppetHuge', sfx: 'K', big: 2 },
    ],
    ev: [[21, 'ppStepDust'], [27, 'ppStageQuake']],
    cancel: ['X'], cw: [28, 42],
  },

  // ---------- chute ↑ : lançador ----------
  // pula e sobe atrás do lançado com o pé para cima
  KU2: {
    name: 'Subida do Titereiro', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'ppCrescent'], [2, { p: 'ppTuck', gh: 0.3 }, 'o'], [6, { p: 'ppCAirKickUp', gh: 0.8 }, 'snap'], [10, { p: 'ppCAirKickUp', gh: 0.3 }], [18, { p: 'ppFall', gh: 0 }, 'o'], [28, 'ppFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: PP_LEG, pad: 24, dmg: 40, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'hit', sfx: 'K' }],
    ev: [[2, 'ppStepDust']],
  },
  // três chutes em tesoura subindo, o boneco aberto em estrela por um instante e o chute duplo que lança alto
  KCU: {
    name: 'Tesoura dos Fios', s: 3, a: 26, r: 16, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'ppCAirKickUp'], [2, { p: 'ppTuck', gh: 0.3 }, 'o'],
      [4, { p: 'ppCScissorA', gh: 0.8 }, 'snap'], [7, { p: 'ppTuck' }, 'o'],
      [9, { p: 'ppCScissorB', gh: 0.8 }, 'snap'], [12, { p: 'ppTuck' }, 'o'],
      [14, { p: 'ppCScissorA', gh: 0.8 }, 'snap'], [17, { p: 'ppCSpread', gh: 0.2 }, 'o'], [20, { p: 'ppCSpread', hd: 12 }],
      [22, { p: 'ppCDoubleKick', gh: 1, rot: 4 }, 'snap'], [28, { p: 'ppCDoubleKick', gh: 0.5, rot: -24 }],
      [45, { p: 'ppFall', rot: 0, gh: 0 }, 'sine'],
    ],
    impulse: [[2, -700, 40], [12, -560, 20]],
    hits: [
      { f: 4, n: 3, seg: PC_FEET, pad: 22, dmg: 24, stun: 26, kb: [30, -480], akb: [30, -500], stop: 3, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 9, n: 3, seg: PC_FEET, pad: 22, dmg: 24, stun: 26, kb: [30, -480], akb: [30, -500], stop: 3, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 14, n: 3, seg: PC_FEET, pad: 22, dmg: 24, stun: 30, kb: [30, -480], akb: [30, -480], stop: 3, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 22, n: 5, seg: PC_FEET, pad: 24, dmg: 58, stun: 36, kb: [260, -1200], akb: [260, -1200], stop: 10, h: 'mid', fx: 'puppetHuge', sfx: 'K', big: 2 },
    ],
    ev: [[17, 'ppBurst'], [22, 'ppTrail']],
    cancel: ['X'], cw: [23, 36],
  },

  // ---------- chute ← : contra-giro ----------
  // dispara girando e fisga o oponente com o calcanhar, trazendo-o de volta
  KB2: {
    name: 'Calcanhar que Puxa', s: 6, a: 4, r: 18,
    anim: [[0, { p: 'ppBackKick', turn: 2 }], [3, { p: 'ppChamber', turn: 2.5, gh: 0.4 }, 'i2'], [6, { p: 'ppCHookKick', turn: 3, gh: 0.9 }, 'snap'], [10, { p: 'ppCHookKick', turn: 3.15, gh: 0.3 }], [17, { p: 'ready', turn: 4, gh: 0 }, 'o'], [28, { p: 'ready', turn: 4 }, 'sine']],
    vel: [[0, 0], [2, 960], [7, 360], [10, 0]],
    hits: [{ f: 6, n: 4, seg: PP_HEEL, pad: 22, dmg: 40, stun: 26, bstun: 13, kb: [0, 0], akb: [0, -300], pullTo: 80, stop: 5, h: 'high', fx: 'hit', sfx: 'K' }],
    ev: [[2, 'ppTrail']],
  },
  // chute que prende, trapézio por cima do oponente (os dois pés na cabeça dele no alto), coice do
  // outro lado e o voo puxado pelos fios que arremessa para o lado oposto
  KCB: {
    name: 'Volta do Teatro', s: 3, a: 38, r: 14, multi: true,
    anim: [
      [0, 'ppCHookKick'], [3, { p: 'ppKick', gh: 0.7 }, 'snap'], [6, { p: 'ppCrouch', gh: 0.2 }, 'o'],
      [9, { p: 'ppTuck', gh: 0.5 }, 'o'], [13, { p: 'ppCStompDown', gh: 1 }, 'snap'], [16, { p: 'ppCStompDown', gh: 0.4 }],
      [18, { p: 'ppTuck', rot: 180 }, 'o'], [21, { p: 'ppTuck', rot: 330 }], [23, { p: 'ppLand', rot: 360, gh: 0 }, 'o'],
      [25, { p: 'ppChamber', rot: 360, turn: 0.5 }, 'i2'], [27, { p: 'ppBackKick', rot: 360, turn: 1, gh: 0.8 }, 'snap'], [30, { p: 'ready', rot: 360, turn: 2 }, 'o'],
      [33, { p: 'ppCVaultKickW', rot: 360, turn: 2, glow: 1 }, 'o'], [36, { p: 'ppCFlyKick', rot: 360, turn: 2, gh: 1 }, 'snap'],
      [42, { p: 'ppCFlyKick', rot: 360, turn: 2, gh: 0.4 }], [55, { p: 'ready', rot: 360, turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [2, 140], [5, 0], [25, 0], [27, 100], [32, 0], [35, 900], [40, 300], [43, 0]],
    impulse: [[35, -380]],
    noPush: [6, 24],
    script(M, F, O, f) { ppVault(M, F, O, f, 7, 15, 190, 86); },
    hits: [
      { f: 3, n: 3, seg: PP_LEG, pad: 20, dmg: 24, stun: 46, bstun: 12, kb: [0, 0], akb: [0, -560], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 13, n: 4, seg: PC_FEET, pad: 22, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -320], stop: 4, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 27, n: 3, seg: PP_HEEL, pad: 22, dmg: 26, stun: 26, bstun: 10, kb: [120, 0], akb: [120, -520], stop: 4, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 36, n: 5, seg: PC_FEET, pad: 22, dmg: 58, stun: 34, bstun: 16, kb: [1000, -240], akb: [1000, -260], wb: true, stop: 10, h: 'mid', fx: 'puppetHuge', sfx: 'K', big: 2 },
    ],
    ev: [[6, 'ppStepDust'], [13, 'ppStepDust'], [34, 'ppTrail']],
    cancel: ['X'], cw: [37, 50],
  },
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
