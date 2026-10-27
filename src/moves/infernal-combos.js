// Carcereiro do Inferno — sequências de leve e de chute por direção (etapa 2 e combo fluido de cada
// direção). Leve: a marcha dos condenados termina no chicote que arremessa (→); a corrente pega as
// canelas e a bola de ferro crava o oponente no chão (↓); as duas correntes giram como hélice no ar
// e a bola desce (↑); o gancho fisga o pescoço e o carcereiro passa por cima pendurado na corrente,
// como um pêndulo (←). Chute: a bota pesada — ciranda de chutes, voo puxado pela corrente, pá que
// levanta, machado do alto, tesoura no ar e a roda por cima do oponente.
'use strict';

Object.assign(CHAR_DEFS.infernal.poses, ifPoses({
  // o gancho fisga o pescoço do oponente por cima e puxa de volta
  jCHookPull: { hip: [10, -76], ln: 14, hd: -4, hF: [62, -26], hB: [-10, 24], fF: [52, 0], fB: [-44, 0], cl: 120, ca: 30 },
  // chute alto para a frente (perna esticada para o alto)
  jCKickUp: { hip: [-6, -96], ln: -30, hd: -6, hF: [30, -20], hB: [-16, 16], fF: [70, -116], fB: [-10, 0] },
  // no ar: gancho para cima, hélice das duas correntes e a bola que crava
  jCAirUp: { hip: [0, -88], ln: -4, hd: -12, hF: [46, -36], hB: [-16, 10], fF: [24, -40], fB: [-12, -18], cl: 130, ca: -50 },
  jCAirWheel: { hip: [0, -88], ln: 6, hd: -6, hF: [44, -14], hB: [40, -20], fF: [26, -42], fB: [-14, -24], cl: 120, bl: 110, glow: 0.6 },
  jCAirSmash: { hip: [0, -88], ln: 30, hd: 16, hF: [24, 24], hB: [52, 28], fF: [10, -40], fB: [-20, -26], bl: 100, ba: 70, glow: 0.8 },
  // pêndulo: o gancho preso no alto à frente e o corpo passando por cima do oponente
  jCVaultW: { hip: [8, -70], ln: 26, hd: -4, hF: [40, -40], hB: [30, -10], fF: [44, 0], fB: [-40, 0], cl: 90, ca: -70 },
  jCVaultTop: { hip: [-24, -92], ln: 34, hd: 16, hF: [-10, 44], hB: [-16, 30], fF: [-34, -44], fB: [-52, -24], cl: 62, ca: 90, glow: 0.6 },
  // chutes da bota pesada (as correntes soltas balançam)
  jCSwitchKick: { hip: [8, -86], ln: -26, hd: 10, hF: [6, 18], hB: [-14, 22], fF: [10, 0], fB: [98, -74] },
  jCRoundKick: { hip: [6, -86], ln: -24, hd: 8, hF: [4, 14], hB: [-14, 20], fF: [96, -96], fB: [-10, 0] },
  jCVaultKickW: { hip: [6, -70], ln: 24, hd: -4, hF: [44, -6], hB: [-12, 22], fF: [36, 0], fB: [-40, -10], cl: 160, ca: 24 },
  jCFlyKick: { hip: [16, -110], ln: -40, hd: 14, hF: [-18, 8], hB: [-26, -12], fF: [112, -96], fB: [86, -82], cl: 110, ca: 176, bl: 90, ba: 190, glow: 0.6 },
  jCScoopW: { hip: [-2, -52], ln: 24, hd: 2, hF: [30, 22], hB: [4, 30], fF: [30, 0], fB: [-36, 0] },
  jCScoopKick: { hip: [6, -60], ln: 20, hd: -12, hF: [34, 24], hB: [-4, 28], fF: [82, -58], fB: [-42, 0] },
  jCAxeUp: { hip: [6, -92], ln: -18, hd: -8, hF: [24, -40], hB: [-10, -30], fF: [56, -178], fB: [-10, -30] },
  jCAxeDown: { hip: [12, -86], ln: 22, hd: 10, hF: [24, -20], hB: [-8, -10], fF: [84, -28], fB: [-14, -36], glow: 0.8 },
  jCAirKickUp: { hip: [0, -88], ln: -28, hd: -14, hF: [14, -30], hB: [-16, -20], fF: [54, -156], fB: [-8, -40] },
  jCScissorA: { hip: [0, -88], ln: -20, hd: -8, hF: [18, -40], hB: [-10, -30], fF: [80, -132], fB: [-24, -30] },
  jCScissorB: { hip: [0, -88], ln: -24, hd: -8, hF: [18, -40], hB: [-10, -30], fF: [-10, -40], fB: [76, -140] },
  // pausa no ar com as duas correntes abertas e o chute duplo que lança
  jCSpread: { hip: [0, -86], ln: 2, hd: 8, hF: [40, -30], hB: [-36, -26], fF: [18, -34], fB: [-14, -36], cl: 110, ca: -40, bl: 90, ba: -140, glow: 1 },
  jCDoubleKick: { hip: [0, -84], ln: -40, hd: -16, hF: [24, -34], hB: [-20, -8], fF: [84, -160], fB: [66, -150], glow: 1 },
  jCHookKick: { hip: [8, -90], ln: 26, hd: 10, hF: [14, 18], hB: [-8, 22], fF: [22, 0], fB: [-106, -96] },
  jCStompDown: { hip: [0, -88], ln: 6, hd: 12, hF: [26, -34], hB: [-14, -20], fF: [16, 10], fB: [-12, 4] },
}));

const IC_FEET = [IF_LEG, ['kB', 'fB']];
const IC_HEEL = ['kB', 'fB'];

// pêndulo na corrente por cima do oponente (quadros f0..f0+n-1, altura h): aterrissa do outro lado,
// a `gap` dele, e vira para ele; encurralado na parede, volta do mesmo lado
function chainVault(M, F, O, f, f0, n, h, gap) {
  if (f === f0) {
    const side = O.x >= F.x ? 1 : -1, lim = ARENA.half - ARENA.wallPad;
    let x1 = O.x + side * gap;
    if (Math.abs(x1) > lim - 4) x1 = O.x - side * gap;
    F.chainArc = { x0: F.x, x1 };
  }
  const V = F.chainArc;
  if (!V || f < f0 || f >= f0 + n) return;
  const u = (f - f0 + 1) / n;
  const g = statsOf(F).gravity * F.grav;
  F.vx = (lerp(V.x0, V.x1, Ease.sine(u)) - F.x) / DT;
  F.vy = (-h * 4 * u * (1 - u) - F.y) / DT - g * DT;
  if (f === f0 + n - 1) { F.face = sgn(O.x - V.x1) || F.face; F.chainArc = null; }
}

Object.assign(MOVES.infernal, {
  // ---------- leve → : avanço ----------
  // o gancho estala de novo, deslizando atrás do empurrão
  LF2: {
    name: 'Gancho do Caminho', s: 6, a: 3, r: 15,
    anim: [[0, 'jPStep'], [2, { p: 'jPStepW', gh: 0.3 }, 'o'], [6, { p: 'jPStep', hip: [26, -62], hF: [74, -4], gh: 0.8 }, 'snap'], [9, { p: 'jPStep', gh: 0.3 }], [16, { p: 'jPStep', hip: [14, -68], cl: 110, ca: 30, gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 3, seg: IF_HOOK, pad: 16, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'hellChain', sfx: 'chainHit' }],
    ev: [[2, 'emberStep']],
  },
  // marcha dos condenados: gancho, bola, gancho, bola avançando e o chicote em brasa que arremessa
  LCF: {
    name: 'Marcha dos Condenados', s: 4, a: 27, r: 19, multi: true,
    anim: [
      [0, 'jPStep'], [2, { p: 'jLashW', gh: 0.2 }, 'o'], [4, { p: 'jLash', gh: 0.7 }, 'snap'],
      [6, { p: 'jBallW', gh: 0.2 }, 'o'], [8, { p: 'jBall', gh: 0.7 }, 'snap'],
      [10, { p: 'jLashW', gh: 0.2 }, 'o'], [12, { p: 'jLash', hF: [60, -16], gh: 0.7 }, 'snap'],
      [14, { p: 'jBallW', gh: 0.2 }, 'o'], [16, { p: 'jBall', hB: [56, -26], ba: -30, gh: 0.7 }, 'snap'],
      [19, { p: 'jWhipW', gh: 0.3 }, 'o'], [23, { p: 'jWhipW', hip: [-18, -74] }],
      [25, { p: 'jWhip', gh: 1 }, 'snap'], [31, { p: 'jWhip', gh: 0.6 }], [37, { p: 'jWhip', hip: [18, -68], cl: 150, ca: 40, gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 150], [17, 140], [19, 0], [23, 0], [24, 1100], [29, 700], [32, 100], [34, 0]],
    hits: [
      { f: 4, n: 2, seg: IF_HOOK, pad: 16, dmg: 17, stun: 16, bstun: 9, kb: [110, 0], stop: 3, h: 'mid', fx: 'hellChain', sfx: 'chainHit' },
      { f: 8, n: 2, seg: IF_BALL, pad: 18, dmg: 17, stun: 16, bstun: 9, kb: [110, 0], stop: 3, h: 'mid', fx: 'hell', sfx: 'K' },
      { f: 12, n: 2, seg: IF_HOOK, pad: 16, dmg: 17, stun: 16, bstun: 9, kb: [110, 0], stop: 3, h: 'mid', fx: 'hellChain', sfx: 'chainHit' },
      { f: 16, n: 2, seg: IF_BALL, pad: 18, dmg: 17, stun: 24, bstun: 10, kb: [90, 0], stop: 3, h: 'high', fx: 'hell', sfx: 'K' },
      { f: 25, n: 6, seg: IF_HOOK, pad: 20, dmg: 56, stun: 34, bstun: 16, kb: [1050, -220], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'hellHuge', sfx: 'H', big: 2 },
    ],
    ev: [[19, 'chainTrail'], [24, 'emberStep']],
    cancel: ['X'], cw: [26, 40],
  },

  // ---------- leve ↓ : rasteira ----------
  // o gancho sobe por cima e desce estalando nas canelas de novo
  LD2: {
    name: 'Corrente nas Canelas', s: 6, a: 3, r: 15,
    anim: [[0, 'jPLow'], [3, { p: 'jPLowW', cl: 80, ca: -110, gh: 0.3 }, 'o'], [6, { p: 'jPLow', ca: 20, gh: 0.8 }, 'snap'], [9, { p: 'jPLow', gh: 0.3 }], [16, { p: 'jPLow', hip: [0, -52], cl: 100, ca: 60, gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: IF_HOOK, pad: 15, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'hellChain', sfx: 'chainHit' }],
    ev: [[4, 'chainTrail']],
  },
  // corrente nas canelas, bola subindo, bota para o alto e a bola de ferro do alto que crava o
  // oponente no chão em brasa (quica)
  LCD: {
    name: 'Âncora no Chão', s: 4, a: 26, r: 22, multi: true,
    anim: [
      [0, 'jPLow'], [2, { p: 'jPLowW', gh: 0.2 }, 'o'], [4, { p: 'jPLow', gh: 0.8 }, 'snap'],
      [7, { p: 'jPLow', hip: [-2, -48] }, 'o'], [9, { p: 'jRise2', hip: [8, -80], hB: [56, -10], ba: -10, gh: 0.8 }, 'snap'],
      [12, { p: 'jRise2' }, 'o'], [15, { p: 'jCKickUp', gh: 0.8 }, 'snap'],
      [19, { p: 'jSlamW', hip: [-4, -90], glow: 1, gh: 0.2 }, 'o'], [23, { p: 'jSlamW', hip: [0, -96], glow: 1 }],
      [26, { p: 'jSlam', gh: 0.9, glow: 1 }, 'snap'], [34, { p: 'jSlam', gh: 0 }], [40, { p: 'jSlam', hip: [10, -60] }], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 200], [16, 160], [18, 0], [24, 0], [26, 220], [28, 0]],
    impulse: [[19, -380]],
    hits: [
      { f: 4, n: 2, seg: IF_HOOK, pad: 15, dmg: 20, stun: 18, bstun: 9, kb: [70, 0], stop: 3, h: 'low', fx: 'hellChain', sfx: 'chainHit' },
      { f: 9, n: 3, seg: IF_BALL, pad: 18, dmg: 22, stun: 24, bstun: 10, kb: [50, -440], akb: [50, -420], stop: 4, h: 'mid', fx: 'hell', sfx: 'K' },
      { f: 15, n: 3, seg: IF_LEG, pad: 22, dmg: 20, stun: 26, bstun: 10, kb: [40, -600], akb: [40, -600], stop: 4, h: 'mid', fx: 'hell', sfx: 'K' },
      { f: 26, n: 4, seg: IF_BALL, pad: 20, dmg: 52, stun: 34, bstun: 16, kb: [120, 950], akb: [120, 950], kd: true, gb: true, stop: 10, h: 'high', fx: 'hellHuge', sfx: 'H', big: 2 },
    ],
    ev: [[12, 'chainTrail'], [26, 'ballQuake']],
    cancel: ['X'], cw: [27, 40],
  },

  // ---------- leve ↑ : lançador ----------
  // salta atrás do lançado e o gancho estala para cima
  LU2: {
    name: 'Salto da Corrente', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'jPUpHigh'], [2, { p: 'jCrouch', gh: 0.2 }, 'o'], [4, { p: 'jCAirUp', gh: 0.6 }, 'o'], [7, { p: 'jCAirUp', hF: [50, -32], ca: -60, gh: 0.8 }, 'snap'], [11, { p: 'jCAirUp', gh: 0.3 }], [20, { p: 'jFall', gh: 0 }, 'sine'], [30, 'jFall']],
    // salto curto atrás do lançado; no ar o carcereiro alcança o oponente (golpe de chão sofre atrito)
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -780, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 520);
    },
    hits: [{ f: 7, n: 4, seg: IF_HOOK, pad: 18, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'hellChain', sfx: 'chainHit' }],
    ev: [[3, 'emberStep']],
  },
  // no ar as duas correntes giram como uma hélice (três golpes subindo junto) e a bola de ferro desce
  // cravando o oponente no chão (quica)
  LCU: {
    name: 'Hélice do Inferno', s: 3, a: 24, r: 16, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'jCAirUp'], [2, { p: 'jCAirWheel', ca: -170, ba: 10, gh: 0.4 }, 'o'],
      [5, { ca: -360, ba: -180 }, 'l'], [9, { ca: -540, ba: -360, fF: [30, -40] }, 'l'], [13, { ca: -720, ba: -540 }, 'l'], [17, { ca: -900, ba: -720 }, 'l'],
      [19, { p: 'jPlungeW', hip: [0, -96], glow: 1, gh: 0.2 }, 'o'], [21, { p: 'jCAirSmash', gh: 1, rot: 12 }, 'snap'],
      [27, { p: 'jCAirSmash', gh: 0.6, rot: 20 }], [43, { p: 'jFall', rot: 0, gh: 0 }, 'sine'],
    ],
    impulse: [[2, -760, 60], [21, 1300, 100]],
    hits: [
      { f: 5, n: 2, seg: IF_HOOKC, pad: 18, dmg: 20, stun: 26, kb: [30, -420], akb: [30, -460], stop: 3, h: 'mid', fx: 'hellChain', sfx: 'chainHit' },
      { f: 9, n: 2, seg: IF_BALLC, pad: 18, dmg: 20, stun: 26, kb: [30, -420], akb: [30, -460], stop: 3, h: 'mid', fx: 'hell', sfx: 'K' },
      { f: 13, n: 2, seg: IF_HOOKC, pad: 18, dmg: 20, stun: 28, kb: [30, -420], akb: [30, -420], stop: 3, h: 'mid', fx: 'hellChain', sfx: 'chainHit' },
      { f: 21, n: 6, seg: IF_BALL, pad: 20, dmg: 58, stun: 34, kb: [140, 1000], akb: [140, 1050], gb: true, stop: 10, h: 'high', fx: 'hellHuge', sfx: 'H', big: 2 },
    ],
    ev: [[2, 'chainTrail'], [21, 'chainTrail']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'ballQuake', o: {}, mv: 'LCU' }); },
    cancel: ['X'], cw: [22, 34],
  },

  // ---------- leve ← : contra-giro ----------
  // gira o corpo e o gancho desce por cima do pescoço do oponente, puxando-o de volta
  LB2: {
    name: 'Fisgada', s: 8, a: 4, r: 17,
    anim: [[0, 'jPHopBack'], [2, { p: 'jPBackhandW', turn: 0.15 }, 'o'], [5, { p: 'jPBackhand', turn: 0.85, gh: 0.6 }, 'i2'], [8, { p: 'jCHookPull', turn: 2, gh: 0.8 }, 'o'], [11, { p: 'jCHookPull', turn: 2, gh: 0.3 }], [15, { p: 'jSYank', turn: 2, gh: 0.5 }, 'o'], [29, { p: 'ready', turn: 2, gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [8, 140], [10, 0]],
    hits: [{ f: 8, n: 4, seg: IF_HOOK, pad: 18, dmg: 30, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'hellChain', sfx: 'chainHit' }],
    ev: [[3, 'chainTrail']],
  },
  // gancho no estômago, pêndulo na corrente por cima do oponente, pouso do outro lado e a bola de
  // ferro que o arremessa para o lado oposto
  LCB: {
    name: 'Pêndulo do Abismo', s: 3, a: 31, r: 14, multi: true,
    anim: [
      [0, 'jCHookPull'], [3, { p: 'jLash', gh: 0.8 }, 'snap'],
      [6, { p: 'jCVaultW', gh: 0.3 }, 'o'], [12, { p: 'jCVaultTop', gh: 0.8 }, 'o'], [16, { p: 'jCVaultTop', gh: 0.4 }],
      [20, { p: 'jTuck', gh: 0.2 }, 'o'], [22, { p: 'jLand', gh: 0 }, 'o'],
      [25, { p: 'jBallW', glow: 1, gh: 0.2 }, 'o'], [28, { p: 'jBall', bl: 140, ba: -4, glow: 1, gh: 1 }, 'snap'],
      [34, { p: 'jBall', gh: 0.5 }], [48, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 120], [5, 0], [24, 0], [26, 200], [30, 0]],
    noPush: [4, 22],
    script(M, F, O, f) { chainVault(M, F, O, f, 6, 16, 180, 92); },
    hits: [
      { f: 3, n: 2, seg: IF_HOOK, pad: 18, dmg: 24, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'hellChain', sfx: 'chainHit' },
      { f: 12, n: 4, seg: IF_HOOK, pad: 20, dmg: 28, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -300], stop: 4, h: 'high', fx: 'hellBig', sfx: 'H' },
      { f: 28, n: 4, seg: IF_BALL, pad: 20, dmg: 62, stun: 34, bstun: 16, kb: [960, -240], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'hellHuge', sfx: 'H', big: 2 },
    ],
    ev: [[6, 'chainSwing'], [26, 'chainTrail']],
    cancel: ['X'], cw: [29, 42],
  },

  // ---------- chute parado ----------
  // troca a perna e solta a bota de trás, entrando
  K2: {
    name: 'Bota Trocada', s: 7, a: 4, r: 17,
    anim: [[0, 'jKick'], [3, { p: 'jKickW', fB: [20, -40], fF: [30, 0] }, 'o'], [7, { p: 'jCSwitchKick', gh: 0.7 }, 'snap'], [11, { p: 'jCSwitchKick', gh: 0.3 }], [18, { p: 'jKickW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: IC_HEEL, pad: 20, dmg: 40, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'hell', sfx: 'K' }],
  },
  // três chutes girando com as correntes voando em volta e o voo com as duas botas (quica na parede)
  KC: {
    name: 'Ciranda de Ferro', s: 4, a: 28, r: 20, multi: true,
    anim: [
      [0, 'jCSwitchKick'], [3, { p: 'jPChamber', turn: 0 }, 'o'], [6, { p: 'jCRoundKick', turn: 0, gh: 0.7 }, 'snap'], [9, { p: 'jPChamber', turn: 0.5, gh: 0.3 }, 'i2'],
      [12, { p: 'jPBackKick', turn: 1, gh: 0.7 }, 'snap'], [15, { p: 'jPChamber', turn: 1.5 }, 'i2'], [18, { p: 'jCRoundKick', turn: 2, gh: 0.7 }, 'snap'],
      [22, { p: 'jTuck', turn: 2.7, hip: [0, -110], glow: 1 }, 'o'], [26, { p: 'jCFlyKick', turn: 4, gh: 1 }, 'snap'], [32, { p: 'jCFlyKick', turn: 4, gh: 0.4 }],
      [40, { p: 'jLand', turn: 4 }, 'o'], [52, { p: 'ready', turn: 4 }, 'sine'],
    ],
    vel: [[0, 0], [2, 220], [8, 120], [20, 80], [22, 0], [25, 260], [30, 0]],
    impulse: [[22, -520]],
    hits: [
      { f: 6, n: 3, seg: IF_LEG, pad: 20, dmg: 25, stun: 22, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'hell', sfx: 'K' },
      { f: 12, n: 3, seg: IC_HEEL, pad: 20, dmg: 25, stun: 22, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'hell', sfx: 'K' },
      { f: 18, n: 3, seg: IF_LEG, pad: 20, dmg: 25, stun: 26, bstun: 10, kb: [110, 0], stop: 4, h: 'mid', fx: 'hell', sfx: 'K' },
      { f: 26, n: 5, seg: IC_FEET, pad: 22, dmg: 60, stun: 34, bstun: 16, kb: [900, -560], akb: [900, -560], wb: true, stop: 10, h: 'mid', fx: 'hellHuge', sfx: 'K', big: 2 },
    ],
    ev: [[22, 'chainTrail']],
    cancel: ['X'], cw: [27, 44],
  },

  // ---------- chute → : avanço ----------
  // o gancho crava à frente e a corrente puxa o carcereiro num voo com as duas botas
  KF2: {
    name: 'Voo Acorrentado', s: 7, a: 5, r: 18,
    anim: [[0, 'jPSideKick'], [3, { p: 'jCVaultKickW', gh: 0.3 }, 'o'], [7, { p: 'jCFlyKick', gh: 0.8 }, 'snap'], [12, { p: 'jCFlyKick', gh: 0.3 }], [19, { p: 'jLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 780], [10, 520], [14, 0]],
    impulse: [[4, -420]],
    hits: [{ f: 7, n: 5, seg: IC_FEET, pad: 22, dmg: 42, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'mid', fx: 'hell', sfx: 'K' }],
    ev: [[3, 'emberStep']],
  },
  // bota frontal, bota lateral, calcanhar girando e o voo puxado pela corrente que arremessa
  KCF: {
    name: 'Investida Acorrentada', s: 4, a: 30, r: 18, multi: true,
    anim: [
      [0, 'jCFlyKick'], [2, { p: 'jKickW', gh: 0.2 }, 'o'], [5, { p: 'jKick', gh: 0.7 }, 'snap'],
      [8, { p: 'jPCraneW', gh: 0.2 }, 'o'], [11, { p: 'jPSideKick', gh: 0.7 }, 'snap'],
      [14, { p: 'jPChamber', turn: 0.5, gh: 0.3 }, 'i2'], [17, { p: 'jPBackKick', turn: 1, gh: 0.8 }, 'snap'], [20, { p: 'ready', turn: 2, gh: 0.2 }, 'o'],
      [23, { p: 'jCVaultKickW', turn: 2, glow: 1 }, 'o'], [27, { p: 'jCFlyKick', turn: 2, glow: 1, gh: 1 }, 'snap'],
      [33, { p: 'jCFlyKick', turn: 2, gh: 0.6 }], [40, { p: 'jLand', turn: 2, gh: 0 }, 'o'], [52, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [2, 200], [20, 170], [22, 0], [25, 0], [26, 1200], [31, 800], [34, 100], [37, 0]],
    impulse: [[26, -380]],
    hits: [
      { f: 5, n: 3, seg: IF_LEG, pad: 20, dmg: 26, stun: 20, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'hell', sfx: 'K' },
      { f: 11, n: 3, seg: ['hip', 'kF', 'fF'], pad: 20, dmg: 26, stun: 20, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'hell', sfx: 'K' },
      { f: 17, n: 3, seg: IC_HEEL, pad: 20, dmg: 26, stun: 26, bstun: 10, kb: [110, 0], stop: 4, h: 'high', fx: 'hell', sfx: 'K' },
      { f: 27, n: 6, seg: IC_FEET, pad: 22, dmg: 60, stun: 34, bstun: 16, kb: [1050, -240], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'hellHuge', sfx: 'K', big: 2 },
    ],
    ev: [[24, 'emberStep']],
    cancel: ['X'], cw: [28, 42],
  },

  // ---------- chute ↓ : rasteira ----------
  // agachado, a bota sobe como pá e levanta de novo quem a rasteira derrubou
  KD2: {
    name: 'Pá de Brasa', s: 5, a: 4, r: 17,
    anim: [[0, 'jSweep'], [2, { p: 'jCScoopW', gh: 0.2 }, 'o'], [5, { p: 'jCScoopKick', gh: 0.8 }, 'snap'], [9, { p: 'jCScoopKick', gh: 0.3 }], [16, { p: 'jCScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: IF_LEG, pad: 22, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'hell', sfx: 'K' }],
  },
  // três pás mantendo o oponente no ar e o machado de calcanhar em brasa que crava
  KCD: {
    name: 'Machado do Condenado', s: 4, a: 26, r: 20, multi: true,
    anim: [
      [0, 'jCScoopKick'], [2, { p: 'jCScoopW', gh: 0.2 }, 'o'], [4, { p: 'jCScoopKick', fF: [96, -54], gh: 0.8 }, 'snap'],
      [7, 'jCScoopW', 'o'], [10, { p: 'jCScoopKick', fF: [92, -84], gh: 0.8 }, 'snap'],
      [13, 'jCScoopW', 'o'], [16, { p: 'jCScoopKick', hip: [8, -70], fF: [80, -118], gh: 0.8 }, 'snap'],
      [19, { p: 'jCrouch', gh: 0 }, 'o'], [22, { p: 'jCAxeUp', glow: 1, gh: 0.3 }, 'o'],
      [27, { p: 'jCAxeDown', glow: 1, gh: 1 }, 'snap'], [33, { p: 'jCAxeDown', gh: 0.5 }], [40, { p: 'jLand', gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 220], [17, 180], [19, 0], [21, 160], [27, 60], [30, 0]],
    impulse: [[21, -780]],
    hits: [
      { f: 4, n: 3, seg: IF_LEG, pad: 22, dmg: 24, stun: 24, bstun: 10, kb: [60, -420], akb: [50, -440], stop: 4, h: 'low', fx: 'hell', sfx: 'K' },
      { f: 10, n: 3, seg: IF_LEG, pad: 22, dmg: 24, stun: 24, bstun: 10, kb: [60, -420], akb: [50, -460], stop: 4, h: 'low', fx: 'hell', sfx: 'K' },
      { f: 16, n: 3, seg: IF_LEG, pad: 22, dmg: 24, stun: 28, bstun: 10, kb: [50, -520], akb: [40, -620], stop: 4, h: 'mid', fx: 'hell', sfx: 'K' },
      { f: 27, n: 6, seg: IF_LEG, pad: 24, dmg: 60, stun: 34, bstun: 16, kb: [120, 1000], akb: [120, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'hellHuge', sfx: 'K', big: 2 },
    ],
    ev: [[21, 'emberStep'], [27, 'ballQuake']],
    cancel: ['X'], cw: [28, 42],
  },

  // ---------- chute ↑ : lançador ----------
  // pula e sobe atrás do lançado com a bota para cima
  KU2: {
    name: 'Subida do Carcereiro', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'jPCrescent'], [2, { p: 'jTuck', gh: 0.3 }, 'o'], [6, { p: 'jCAirKickUp', gh: 0.8 }, 'snap'], [10, { p: 'jCAirKickUp', gh: 0.3 }], [18, { p: 'jFall', gh: 0 }, 'o'], [28, 'jFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: IF_LEG, pad: 24, dmg: 40, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'hell', sfx: 'K' }],
    ev: [[2, 'emberStep']],
  },
  // três chutes em tesoura subindo, as correntes abertas por um instante e o chute duplo que lança alto
  KCU: {
    name: 'Tesoura Infernal', s: 3, a: 26, r: 16, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'jCAirKickUp'], [2, { p: 'jTuck', gh: 0.3 }, 'o'],
      [4, { p: 'jCScissorA', gh: 0.8 }, 'snap'], [7, { p: 'jTuck' }, 'o'],
      [9, { p: 'jCScissorB', gh: 0.8 }, 'snap'], [12, { p: 'jTuck' }, 'o'],
      [14, { p: 'jCScissorA', gh: 0.8 }, 'snap'], [17, { p: 'jCSpread', gh: 0.2 }, 'o'], [20, { p: 'jCSpread', hd: 12 }],
      [22, { p: 'jCDoubleKick', gh: 1, rot: 4 }, 'snap'], [28, { p: 'jCDoubleKick', gh: 0.5, rot: -24 }],
      [45, { p: 'jFall', rot: 0, gh: 0 }, 'sine'],
    ],
    impulse: [[2, -700, 40], [12, -560, 20]],
    hits: [
      { f: 4, n: 3, seg: IC_FEET, pad: 22, dmg: 24, stun: 26, kb: [30, -480], akb: [30, -500], stop: 3, h: 'mid', fx: 'hell', sfx: 'K' },
      { f: 9, n: 3, seg: IC_FEET, pad: 22, dmg: 24, stun: 26, kb: [30, -480], akb: [30, -500], stop: 3, h: 'mid', fx: 'hell', sfx: 'K' },
      { f: 14, n: 3, seg: IC_FEET, pad: 22, dmg: 24, stun: 30, kb: [30, -480], akb: [30, -480], stop: 3, h: 'mid', fx: 'hell', sfx: 'K' },
      { f: 22, n: 5, seg: IC_FEET, pad: 24, dmg: 58, stun: 36, kb: [260, -1200], akb: [260, -1200], stop: 10, h: 'mid', fx: 'hellHuge', sfx: 'K', big: 2 },
    ],
    ev: [[17, 'hellBurst'], [22, 'chainTrail']],
    cancel: ['X'], cw: [23, 36],
  },

  // ---------- chute ← : contra-giro ----------
  // dispara girando e fisga o oponente com o calcanhar, trazendo-o de volta
  KB2: {
    name: 'Calcanhar Fisgador', s: 6, a: 4, r: 18,
    anim: [[0, { p: 'jPBackKick', turn: 2 }], [3, { p: 'jPChamber', turn: 2.5, gh: 0.4 }, 'i2'], [6, { p: 'jCHookKick', turn: 3, gh: 0.9 }, 'snap'], [10, { p: 'jCHookKick', turn: 3.15, gh: 0.3 }], [17, { p: 'ready', turn: 4, gh: 0 }, 'o'], [28, { p: 'ready', turn: 4 }, 'sine']],
    vel: [[0, 0], [2, 960], [7, 360], [10, 0]],
    hits: [{ f: 6, n: 4, seg: IC_HEEL, pad: 22, dmg: 40, stun: 26, bstun: 13, kb: [0, 0], akb: [0, -300], pullTo: 80, stop: 5, h: 'high', fx: 'hell', sfx: 'K' }],
    ev: [[2, 'chainTrail']],
  },
  // bota que prende, mortal por cima do oponente (as duas botas na cabeça dele no alto), coice do outro
  // lado e o voo puxado pela corrente que arremessa para o lado oposto
  KCB: {
    name: 'Roda do Condenado', s: 3, a: 38, r: 14, multi: true,
    anim: [
      [0, 'jCHookKick'], [3, { p: 'jKick', gh: 0.7 }, 'snap'], [6, { p: 'jCrouch', gh: 0.2 }, 'o'],
      // sobe por cima, desce as duas botas na cabeça dele no ápice e só então dá o mortal para pousar
      [9, { p: 'jTuck', gh: 0.5 }, 'o'], [13, { p: 'jCStompDown', gh: 1 }, 'snap'], [16, { p: 'jCStompDown', gh: 0.4 }],
      [18, { p: 'jTuck', rot: 180 }, 'o'], [21, { p: 'jTuck', rot: 330 }], [23, { p: 'jLand', rot: 360, gh: 0 }, 'o'],
      [25, { p: 'jPChamber', rot: 360, turn: 0.5 }, 'i2'], [27, { p: 'jPBackKick', rot: 360, turn: 1, gh: 0.8 }, 'snap'], [30, { p: 'ready', rot: 360, turn: 2 }, 'o'],
      [33, { p: 'jCVaultKickW', rot: 360, turn: 2, glow: 1 }, 'o'], [36, { p: 'jCFlyKick', rot: 360, turn: 2, gh: 1 }, 'snap'],
      [42, { p: 'jCFlyKick', rot: 360, turn: 2, gh: 0.4 }], [55, { p: 'ready', rot: 360, turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [2, 140], [5, 0], [25, 0], [27, 100], [32, 0], [35, 900], [40, 300], [43, 0]],
    impulse: [[35, -380]],
    noPush: [6, 24],
    script(M, F, O, f) { chainVault(M, F, O, f, 7, 15, 190, 86); },
    hits: [
      { f: 3, n: 3, seg: IF_LEG, pad: 20, dmg: 24, stun: 46, bstun: 12, kb: [0, 0], akb: [0, -560], stop: 4, h: 'mid', fx: 'hell', sfx: 'K' },
      { f: 13, n: 4, seg: IC_FEET, pad: 22, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -320], stop: 4, h: 'high', fx: 'hell', sfx: 'K' },
      { f: 27, n: 3, seg: IC_HEEL, pad: 22, dmg: 26, stun: 26, bstun: 10, kb: [120, 0], akb: [120, -520], stop: 4, h: 'high', fx: 'hell', sfx: 'K' },
      { f: 36, n: 5, seg: IC_FEET, pad: 22, dmg: 58, stun: 34, bstun: 16, kb: [1000, -240], akb: [1000, -260], wb: true, stop: 10, h: 'mid', fx: 'hellHuge', sfx: 'K', big: 2 },
    ],
    ev: [[6, 'emberStep'], [13, 'emberStep'], [34, 'chainTrail']],
    cancel: ['X'], cw: [37, 50],
  },
});
