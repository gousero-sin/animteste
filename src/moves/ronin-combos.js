// Rōnin da Lâmina Longa — sequências de leve e de chute por direção (etapa 2 e combo fluido de cada
// direção). Leve: a marcha de cortes termina na ceifa que arremessa (→); a bainha pega as canelas, a
// lâmina sobe e desce cravando o oponente no chão (↓); no ar a ōdachi gira como hélice e desce
// cravando (↑); a bainha fisga e o rōnin passa por cima, cravando de cima, e corta para o outro lado
// (←). Chute: chutes trocados, voadora, pá que levanta, machado do alto, tesoura no ar e a roda por
// cima do oponente que termina num iai.
'use strict';

Object.assign(CHAR_DEFS.ronin.poses, rnPoses({
  // chute alto para a frente (perna esticada para o alto)
  rcKickUp: { hip: [-6, -96], ln: -30, hd: -6, hF: [30, -20], hB: [-16, 16], fF: [70, -116], fB: [-10, 0] },
  // no ar: a bainha para cima, a hélice da ōdachi numa mão só
  rcAirUp: { hip: [0, -88], ln: -4, hd: -12, hF: [-8, -44], hB: [44, -30], fF: [24, -40], fB: [-12, -18], spear: 1, sa: -160, sg: 50, sbw: 0, sw: 1, swa: -60 },
  rcHeli: { hip: [0, -88], ln: 4, hd: -10, hF: [14, -54], hB: [-20, 10], fF: [24, -40], fB: [-12, -26], spear: 1, sg: 60, sbw: 0, glow: 0.6 },
  // fisgar com a bainha e puxar
  rcHook: { hip: [10, -76], ln: 12, hd: -4, hF: [-14, -36], hB: [62, -18], fF: [50, 0], fB: [-44, 0], spear: 1, sa: -166, sg: 50, sbw: 0, sw: 1, swa: 14 },
  rcPull: { hip: [-12, -76], ln: -8, hd: 4, hF: [-12, -30], hB: [-10, 24], fF: [36, 0], fB: [-46, 0], spear: 1, sa: -160, sg: 50, sbw: 0, sw: 1, swa: 160 },
  // por cima do oponente: a lâmina apontada para baixo no ápice
  rcVaultW: { hip: [8, -70], ln: 26, hd: -4, hF: [26, -44], fF: [44, 0], fB: [-40, 0], spear: 1, sa: -110, sg: 54, sb: 12, sbw: 1 },
  rcVaultTop: { hip: [0, -92], ln: 10, hd: 20, hF: [10, 40], fF: [-20, -50], fB: [-40, -40], spear: 1, sa: 92, sg: 52, sb: 12, sbw: 1, glow: 0.8 },
  // chutes
  rcSwitchKick: { hip: [8, -86], ln: -26, hd: 10, hF: [6, 18], hB: [-14, 22], fF: [10, 0], fB: [98, -74] },
  rcRoundKick: { hip: [6, -86], ln: -24, hd: 8, hF: [4, 14], hB: [-14, 20], fF: [96, -96], fB: [-10, 0] },
  rcTornadoKick: { hip: [10, -104], ln: -30, hd: 10, hF: [10, -20], hB: [-20, -10], fF: [104, -88], fB: [40, -40], glow: 0.6 },
  rcVaultKickW: { hip: [6, -70], ln: 24, hd: -4, hF: [44, -6], hB: [-12, 22], fF: [36, 0], fB: [-40, -10] },
  rcFlyKick: { hip: [16, -110], ln: -40, hd: 14, hF: [-18, 8], hB: [-26, -12], fF: [112, -96], fB: [86, -82], glow: 0.6 },
  rcScoopW: { hip: [-2, -52], ln: 24, hd: 2, hF: [30, 22], hB: [4, 30], fF: [30, 0], fB: [-36, 0] },
  rcScoopKick: { hip: [6, -60], ln: 20, hd: -12, hF: [34, 24], hB: [-4, 28], fF: [82, -58], fB: [-42, 0] },
  rcAxeUp: { hip: [6, -92], ln: -18, hd: -8, hF: [24, -40], hB: [-10, -30], fF: [56, -178], fB: [-10, -30] },
  rcAxeDown: { hip: [12, -86], ln: 22, hd: 10, hF: [24, -20], hB: [-8, -10], fF: [84, -28], fB: [-14, -36], glow: 0.8 },
  rcAirKickUp: { hip: [0, -88], ln: -28, hd: -14, hF: [14, -30], hB: [-16, -20], fF: [54, -156], fB: [-8, -40] },
  rcScissorA: { hip: [0, -88], ln: -20, hd: -8, hF: [18, -40], hB: [-10, -30], fF: [80, -132], fB: [-24, -30] },
  rcScissorB: { hip: [0, -88], ln: -24, hd: -8, hF: [18, -40], hB: [-10, -30], fF: [-10, -40], fB: [76, -140] },
  // pausa no ar com a ōdachi sobre a cabeça e o chute duplo que lança
  rcSpread: { hip: [0, -86], ln: 2, hd: 8, hF: [10, -70], fF: [18, -34], fB: [-14, -36], spear: 1, sa: -96, sg: 54, sb: 12, sbw: 1, glow: 1 },
  rcDoubleKick: { hip: [0, -84], ln: -40, hd: -16, hF: [24, -34], hB: [-20, -8], fF: [84, -160], fB: [66, -150], glow: 1 },
  rcHookKick: { hip: [8, -90], ln: 26, hd: 10, hF: [14, 18], hB: [-8, 22], fF: [22, 0], fB: [-106, -96] },
  rcStompDown: { hip: [0, -88], ln: 6, hd: 12, hF: [26, -34], hB: [-14, -20], fF: [16, 10], fB: [-12, 4] },
}));

const RC_FEET = [RN_LEG, RN_HEEL];

// arco roteirizado por cima do oponente (quadros f0..f0+n-1, altura h): aterrissa do outro lado, a
// `gap` dele, e vira para ele; encurralado na parede, volta do mesmo lado
function roninVault(M, F, O, f, f0, n, h, gap) {
  if (f === f0) {
    const side = O.x >= F.x ? 1 : -1, lim = ARENA.half - ARENA.wallPad;
    let x1 = O.x + side * gap;
    if (Math.abs(x1) > lim - 4) x1 = O.x - side * gap;
    F.roninArc = { x0: F.x, x1 };
  }
  const V = F.roninArc;
  if (!V || f < f0 || f >= f0 + n) return;
  const u = (f - f0 + 1) / n;
  const g = statsOf(F).gravity * F.grav;
  F.vx = (lerp(V.x0, V.x1, Ease.sine(u)) - F.x) / DT;
  F.vy = (-h * 4 * u * (1 - u) - F.y) / DT - g * DT;
  if (f === f0 + n - 1) { F.face = sgn(O.x - V.x1) || F.face; F.roninArc = null; }
}

Object.assign(MOVES.ronin, {
  // ---------- leve → : avanço ----------
  // o pomo estala de novo, deslizando atrás do empurrão
  LF2: {
    name: 'Segunda Estocada', s: 6, a: 3, r: 15,
    anim: [[0, 'rpStep'], [2, { p: 'rpStepW', gh: 0.3 }, 'o'], [6, { p: 'rpStep', hip: [26, -62], hF: [74, 0], gh: 0.8 }, 'snap'], [9, { p: 'rpStep', gh: 0.3 }], [16, { p: 'rpStep', hip: [14, -68], hF: [50, 22], gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 3, seg: RN_FIST_ARM, pad: 16, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'tsuka', sfx: 'L' }],
    ev: [[2, 'rnStep']],
  },
  // marcha das sete luas: quatro cortes andando e a ceifa final que arremessa na horizontal
  LCF: {
    name: 'Marcha das Sete Luas', s: 4, a: 27, r: 19, multi: true,
    anim: [
      [0, 'rpStep'], [2, { p: 'rShortW', gh: 0.2 }, 'o'], [4, { p: 'rShort', gh: 0.7 }, 'snap'],
      [6, { p: 'rpUpW', gh: 0.2 }, 'o'], [8, { p: 'rpUp', gh: 0.7 }, 'snap'],
      [10, { p: 'rpDiagW', gh: 0.2 }, 'o'], [12, { p: 'rpDiag', gh: 0.7 }, 'snap'],
      [14, { p: 'rpLowCutW', sa: 190, gh: 0.2 }, 'o'], [16, { p: 'rpLowCut', hip: [10, -56], gh: 0.7 }, 'snap'],
      [19, { p: 'rSweepW', glow: 1, gh: 0.3 }, 'o'], [23, { p: 'rSweepW', hip: [-18, -74], glow: 1 }],
      [25, { p: 'rSweep', gh: 1 }, 'snap'], [31, { p: 'rSweep', gh: 0.6 }], [37, { p: 'rSweepEnd', hip: [18, -68], gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 150], [17, 140], [19, 0], [23, 0], [24, 1100], [29, 700], [32, 100], [34, 0]],
    hits: [
      { f: 4, n: 2, seg: RN_LINE, pad: 16, dmg: 17, stun: 16, bstun: 9, kb: [110, 0], stop: 3, h: 'high', fx: 'cut', sfx: 'slash' },
      { f: 8, n: 2, seg: RN_LINE, pad: 16, dmg: 17, stun: 16, bstun: 9, kb: [110, 0], stop: 3, h: 'mid', fx: 'cut', sfx: 'slash' },
      { f: 12, n: 2, seg: RN_LINE, pad: 16, dmg: 17, stun: 16, bstun: 9, kb: [110, 0], stop: 3, h: 'high', fx: 'cut', sfx: 'slash' },
      { f: 16, n: 2, seg: RN_LINE, pad: 16, dmg: 17, stun: 24, bstun: 10, kb: [90, 0], stop: 3, h: 'low', fx: 'cut', sfx: 'slash' },
      { f: 25, n: 6, seg: RN_LINE, pad: 20, dmg: 56, stun: 34, bstun: 16, kb: [1050, -220], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'cutHuge', sfx: 'H', big: 2 },
    ],
    ev: [[2, 'iaiDraw'], [19, 'rnCharge'], [24, 'rnDash'], [25, 'bladeArc']],
    cancel: ['X'], cw: [26, 40],
  },

  // ---------- leve ↓ : rasteira ----------
  // a bainha sobe por cima e desce estalando nas canelas de novo
  LD2: {
    name: 'Bainha Baixa Dupla', s: 6, a: 3, r: 15,
    anim: [[0, 'rpSayaLow'], [3, { p: 'rpSayaLowW', swa: -120, hB: [20, -10], gh: 0.3 }, 'o'], [6, { p: 'rpSayaLow', swa: 24, gh: 0.8 }, 'snap'], [9, { p: 'rpSayaLow', gh: 0.3 }], [16, { p: 'rpSayaLow', hip: [0, -52], swa: 60, gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: RN_SAYA_ARM, pad: 16, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'saya', sfx: 'K' }],
  },
  // bainha nas canelas, lâmina subindo, chute para o alto e a ōdachi cravada de cima no oponente (quica)
  LCD: {
    name: 'Âncora da Lâmina', s: 4, a: 26, r: 22, multi: true,
    anim: [
      [0, 'rpSayaLow'], [2, { p: 'rpSayaLowW', gh: 0.2 }, 'o'], [4, { p: 'rpSayaLow', gh: 0.8 }, 'snap'],
      [7, { p: 'rRiseW', hip: [-2, -52], sa: 24 }, 'o'], [9, { p: 'rRiseHit', gh: 0.8 }, 'snap'],
      [12, { p: 'rRiseTop' }, 'o'], [15, { p: 'rcKickUp', gh: 0.8 }, 'snap'],
      [19, { p: 'rsStabW', hip: [-4, -90], glow: 1, gh: 0.2 }, 'o'], [23, { p: 'rsStabW', hip: [0, -96], glow: 1 }],
      [26, { p: 'rsStab', gh: 0.9, glow: 1 }, 'snap'], [34, { p: 'rsStab', gh: 0 }], [40, { p: 'rsStab', hip: [6, -60] }], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 200], [16, 160], [18, 0], [24, 0], [26, 220], [28, 0]],
    impulse: [[19, -380]],
    hits: [
      { f: 4, n: 2, seg: RN_SAYA_ARM, pad: 16, dmg: 20, stun: 18, bstun: 9, kb: [70, 0], stop: 3, h: 'low', fx: 'saya', sfx: 'K' },
      { f: 9, n: 3, seg: RN_LINE, pad: 18, dmg: 22, stun: 24, bstun: 10, kb: [50, -440], akb: [50, -420], stop: 4, h: 'mid', fx: 'cut', sfx: 'slash' },
      { f: 15, n: 3, seg: RN_LEG, pad: 22, dmg: 20, stun: 26, bstun: 10, kb: [40, -600], akb: [40, -600], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 26, n: 4, seg: RN_LINE, pad: 20, dmg: 52, stun: 34, bstun: 16, kb: [120, 950], akb: [120, 950], kd: true, gb: true, stop: 10, h: 'high', fx: 'cutHuge', sfx: 'H', big: 2 },
    ],
    ev: [[7, 'iaiDraw'], [9, 'bladeArc'], [26, 'bladeQuake']],
    cancel: ['X'], cw: [27, 40],
  },

  // ---------- leve ↑ : lançador ----------
  // salta atrás do lançado e a bainha estala para cima
  LU2: {
    name: 'Salto da Bainha', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'rpSayaUp'], [2, { p: 'rCrouch', gh: 0.2 }, 'o'], [4, { p: 'rcAirUp', gh: 0.6 }, 'o'], [7, { p: 'rcAirUp', hB: [48, -50], swa: -74, gh: 0.8 }, 'snap'], [11, { p: 'rcAirUp', gh: 0.3 }], [20, { p: 'rFall', gh: 0 }, 'sine'], [30, 'rFall']],
    // salto curto atrás do lançado; no ar o rōnin alcança o oponente (golpe de chão sofre atrito)
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -780, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 520);
    },
    hits: [{ f: 7, n: 4, seg: RN_SAYA_ARM, pad: 18, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'saya', sfx: 'K' }],
    ev: [[3, 'rnStep']],
  },
  // lua partida: no ar a ōdachi gira como hélice numa mão (três cortes subindo junto) e desce cravando
  // o oponente no chão (quica)
  LCU: {
    name: 'Lua Partida', s: 3, a: 24, r: 16, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'rcAirUp'], [2, { p: 'rcHeli', sa: -170, gh: 0.4 }, 'o'],
      [5, { sa: -360 }, 'l'], [9, { sa: -540, fF: [30, -40] }, 'l'], [13, { sa: -720 }, 'l'], [17, { sa: -900 }, 'l'],
      [19, { p: 'rsPlungeW', sa: -820, hip: [0, -96], glow: 1, gh: 0.2 }, 'o'], [21, { p: 'rsPlunge', sa: -628, gh: 1, rot: 12 }, 'snap'],
      [27, { p: 'rsPlunge', sa: -628, gh: 0.6, rot: 20 }], [43, { p: 'rFall', rot: 0, gh: 0 }, 'sine'],
    ],
    impulse: [[2, -760, 60], [21, 1300, 100]],
    hits: [
      { f: 5, n: 2, seg: RN_BLADE, pad: 18, dmg: 20, stun: 26, kb: [30, -420], akb: [30, -460], stop: 3, h: 'mid', fx: 'cut', sfx: 'slash' },
      { f: 9, n: 2, seg: RN_BLADE, pad: 18, dmg: 20, stun: 26, kb: [30, -420], akb: [30, -460], stop: 3, h: 'mid', fx: 'cut', sfx: 'slash' },
      { f: 13, n: 2, seg: RN_BLADE, pad: 18, dmg: 20, stun: 28, kb: [30, -420], akb: [30, -420], stop: 3, h: 'mid', fx: 'cut', sfx: 'slash' },
      { f: 21, n: 6, seg: RN_LINE, pad: 20, dmg: 58, stun: 34, kb: [140, 1000], akb: [140, 1050], gb: true, stop: 10, h: 'high', fx: 'cutHuge', sfx: 'H', big: 2 },
    ],
    ev: [[2, 'bladeArc'], [21, 'bladeArc']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'bladeQuake', o: {}, mv: 'LCU' }); },
    cancel: ['X'], cw: [22, 34],
  },

  // ---------- leve ← : contra-giro ----------
  // gira o corpo e a bainha fisga o pescoço do oponente, puxando-o de volta
  LB2: {
    name: 'Gancho da Bainha', s: 8, a: 4, r: 17,
    anim: [[0, 'rpHopBack'], [2, { p: 'rpSayaUpW', turn: 0.15, swa: 140 }, 'o'], [5, { p: 'rpSayaUp', turn: 0.85, swa: 40, gh: 0.6 }, 'i2'], [8, { p: 'rcHook', turn: 2, gh: 0.8 }, 'o'], [11, { p: 'rcHook', turn: 2, gh: 0.3 }], [15, { p: 'rcPull', turn: 2, gh: 0.5 }, 'o'], [29, { p: 'ready', turn: 2, gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [8, 140], [10, 0]],
    hits: [{ f: 8, n: 4, seg: RN_SAYA_ARM, pad: 18, dmg: 30, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'saya', sfx: 'K' }],
    ev: [[3, 'iaiDraw']],
  },
  // travessia: um corte curto que prende, o salto por cima com a lâmina cravando de cima, o pouso do
  // outro lado e a ceifa que arremessa o oponente para o lado oposto
  LCB: {
    name: 'Travessia do Rōnin', s: 3, a: 31, r: 14, multi: true,
    anim: [
      [0, { p: 'rcPull', sw: 0, sa: -140 }], [3, { p: 'rShort', gh: 0.8 }, 'snap'],
      [6, { p: 'rcVaultW', gh: 0.3 }, 'o'], [12, { p: 'rcVaultTop', gh: 0.8 }, 'o'], [16, { p: 'rcVaultTop', gh: 0.4 }],
      [20, { p: 'rTuck', spear: 1, sa: -120, gh: 0.2 }, 'o'], [22, { p: 'rLand', spear: 1, sa: -150, gh: 0 }, 'o'],
      [25, { p: 'rSweepW', glow: 1, gh: 0.2 }, 'o'], [28, { p: 'rSweep', glow: 1, gh: 1 }, 'snap'],
      [34, { p: 'rSweep', gh: 0.5 }], [48, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 120], [5, 0], [24, 0], [26, 200], [30, 0]],
    noPush: [4, 22],
    script(M, F, O, f) { roninVault(M, F, O, f, 6, 16, 180, 92); },
    hits: [
      { f: 3, n: 2, seg: RN_LINE, pad: 18, dmg: 24, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'cut', sfx: 'slash' },
      { f: 12, n: 4, seg: RN_LINE, pad: 20, dmg: 28, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -300], stop: 4, h: 'high', fx: 'cutBig', sfx: 'H' },
      { f: 28, n: 4, seg: RN_LINE, pad: 20, dmg: 62, stun: 34, bstun: 16, kb: [960, -240], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'cutHuge', sfx: 'H', big: 2 },
    ],
    ev: [[6, 'rnStep'], [12, 'bladeArc'], [26, 'rnCharge'], [28, 'bladeArc']],
    cancel: ['X'], cw: [29, 42],
  },

  // ---------- chute parado ----------
  // troca a perna e solta o chute de trás, entrando
  K2: {
    name: 'Chute Trocado', s: 7, a: 4, r: 17,
    anim: [[0, 'rKick'], [3, { p: 'rKickW', fB: [20, -40], fF: [30, 0] }, 'o'], [7, { p: 'rcSwitchKick', gh: 0.7 }, 'snap'], [11, { p: 'rcSwitchKick', gh: 0.3 }], [18, { p: 'rKickW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: RN_HEEL, pad: 20, dmg: 40, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'hit', sfx: 'K' }],
  },
  // três chutes girando e a voadora de dois pés que arremessa (quica na parede)
  KC: {
    name: 'Rajada do Rōnin', s: 4, a: 28, r: 20, multi: true,
    anim: [
      [0, 'rcSwitchKick'], [3, { p: 'rpChamber', turn: 0 }, 'o'], [6, { p: 'rcRoundKick', turn: 0, gh: 0.7 }, 'snap'], [9, { p: 'rpChamber', turn: 0.5, gh: 0.3 }, 'i2'],
      [12, { p: 'rpBackKick', turn: 1, gh: 0.7 }, 'snap'], [15, { p: 'rpChamber', turn: 1.5 }, 'i2'], [18, { p: 'rcRoundKick', turn: 2, gh: 0.7 }, 'snap'],
      [22, { p: 'rTuck', turn: 2.7, hip: [0, -110], glow: 1 }, 'o'], [26, { p: 'rcFlyKick', turn: 4, gh: 1 }, 'snap'], [32, { p: 'rcFlyKick', turn: 4, gh: 0.4 }],
      [40, { p: 'rLand', turn: 4 }, 'o'], [52, { p: 'ready', turn: 4 }, 'sine'],
    ],
    vel: [[0, 0], [2, 220], [8, 120], [20, 80], [22, 0], [25, 260], [30, 0]],
    impulse: [[22, -520]],
    hits: [
      { f: 6, n: 3, seg: RN_LEG, pad: 20, dmg: 25, stun: 22, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 12, n: 3, seg: RN_HEEL, pad: 20, dmg: 25, stun: 22, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 18, n: 3, seg: RN_LEG, pad: 20, dmg: 25, stun: 26, bstun: 10, kb: [110, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 26, n: 5, seg: RC_FEET, pad: 22, dmg: 60, stun: 34, bstun: 16, kb: [900, -560], akb: [900, -560], wb: true, stop: 10, h: 'mid', fx: 'cutHuge', sfx: 'K', big: 2 },
    ],
    ev: [[22, 'rnStep']],
    cancel: ['X'], cw: [27, 44],
  },

  // ---------- chute → : avanço ----------
  // segunda voadora, correndo atrás de quem foi empurrado
  KF2: {
    name: 'Chute Voador', s: 7, a: 5, r: 18,
    anim: [[0, 'rpSideKick'], [3, { p: 'rcVaultKickW', gh: 0.3 }, 'o'], [7, { p: 'rcFlyKick', gh: 0.8 }, 'snap'], [12, { p: 'rcFlyKick', gh: 0.3 }], [19, { p: 'rLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 780], [10, 520], [14, 0]],
    impulse: [[4, -420]],
    hits: [{ f: 7, n: 5, seg: RC_FEET, pad: 22, dmg: 42, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'mid', fx: 'hit', sfx: 'K' }],
    ev: [[3, 'rnStep']],
  },
  // chute frontal, lateral, calcanhar girando e a voadora de dois pés que arremessa
  KCF: {
    name: 'Investida de Chutes', s: 4, a: 30, r: 18, multi: true,
    anim: [
      [0, 'rcFlyKick'], [2, { p: 'rKickW', gh: 0.2 }, 'o'], [5, { p: 'rKick', gh: 0.7 }, 'snap'],
      [8, { p: 'rpCraneW', gh: 0.2 }, 'o'], [11, { p: 'rpSideKick', gh: 0.7 }, 'snap'],
      [14, { p: 'rpChamber', turn: 0.5, gh: 0.3 }, 'i2'], [17, { p: 'rpBackKick', turn: 1, gh: 0.8 }, 'snap'], [20, { p: 'ready', turn: 2, gh: 0.2 }, 'o'],
      [23, { p: 'rcVaultKickW', turn: 2, glow: 1 }, 'o'], [27, { p: 'rcFlyKick', turn: 2, glow: 1, gh: 1 }, 'snap'],
      [33, { p: 'rcFlyKick', turn: 2, gh: 0.6 }], [40, { p: 'rLand', turn: 2, gh: 0 }, 'o'], [52, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [2, 200], [20, 170], [22, 0], [25, 0], [26, 1200], [31, 800], [34, 100], [37, 0]],
    impulse: [[26, -380]],
    hits: [
      { f: 5, n: 3, seg: RN_LEG, pad: 20, dmg: 26, stun: 20, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 11, n: 3, seg: ['hip', 'kF', 'fF'], pad: 20, dmg: 26, stun: 20, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 17, n: 3, seg: RN_HEEL, pad: 20, dmg: 26, stun: 26, bstun: 10, kb: [110, 0], stop: 4, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 27, n: 6, seg: RC_FEET, pad: 22, dmg: 60, stun: 34, bstun: 16, kb: [1050, -240], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'cutHuge', sfx: 'K', big: 2 },
    ],
    ev: [[24, 'rnDash']],
    cancel: ['X'], cw: [28, 42],
  },

  // ---------- chute ↓ : rasteira ----------
  // agachado, o pé sobe como pá e levanta de novo quem a rasteira derrubou
  KD2: {
    name: 'Pá do Rōnin', s: 5, a: 4, r: 17,
    anim: [[0, 'rSweepLow'], [2, { p: 'rcScoopW', gh: 0.2 }, 'o'], [5, { p: 'rcScoopKick', gh: 0.8 }, 'snap'], [9, { p: 'rcScoopKick', gh: 0.3 }], [16, { p: 'rcScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: RN_LEG, pad: 22, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'hit', sfx: 'K' }],
  },
  // três pás mantendo o oponente no ar e o machado de calcanhar que crava
  KCD: {
    name: 'Machado do Rōnin', s: 4, a: 26, r: 20, multi: true,
    anim: [
      [0, 'rcScoopKick'], [2, { p: 'rcScoopW', gh: 0.2 }, 'o'], [4, { p: 'rcScoopKick', fF: [96, -54], gh: 0.8 }, 'snap'],
      [7, 'rcScoopW', 'o'], [10, { p: 'rcScoopKick', fF: [92, -84], gh: 0.8 }, 'snap'],
      [13, 'rcScoopW', 'o'], [16, { p: 'rcScoopKick', hip: [8, -70], fF: [80, -118], gh: 0.8 }, 'snap'],
      [19, { p: 'rCrouch', gh: 0 }, 'o'], [22, { p: 'rcAxeUp', glow: 1, gh: 0.3 }, 'o'],
      [27, { p: 'rcAxeDown', glow: 1, gh: 1 }, 'snap'], [33, { p: 'rcAxeDown', gh: 0.5 }], [40, { p: 'rLand', gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 220], [17, 180], [19, 0], [21, 160], [27, 60], [30, 0]],
    impulse: [[21, -780]],
    hits: [
      { f: 4, n: 3, seg: RN_LEG, pad: 22, dmg: 24, stun: 24, bstun: 10, kb: [60, -420], akb: [50, -440], stop: 4, h: 'low', fx: 'hit', sfx: 'K' },
      { f: 10, n: 3, seg: RN_LEG, pad: 22, dmg: 24, stun: 24, bstun: 10, kb: [60, -420], akb: [50, -460], stop: 4, h: 'low', fx: 'hit', sfx: 'K' },
      { f: 16, n: 3, seg: RN_LEG, pad: 22, dmg: 24, stun: 28, bstun: 10, kb: [50, -520], akb: [40, -620], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 27, n: 6, seg: RN_LEG, pad: 24, dmg: 60, stun: 34, bstun: 16, kb: [120, 1000], akb: [120, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'cutHuge', sfx: 'K', big: 2 },
    ],
    ev: [[21, 'rnStep'], [27, 'bladeQuake']],
    cancel: ['X'], cw: [28, 42],
  },

  // ---------- chute ↑ : lançador ----------
  // pula e sobe atrás do lançado com o pé para cima
  KU2: {
    name: 'Subida do Rōnin', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'rpCrescent'], [2, { p: 'rTuck', gh: 0.3 }, 'o'], [6, { p: 'rcAirKickUp', gh: 0.8 }, 'snap'], [10, { p: 'rcAirKickUp', gh: 0.3 }], [18, { p: 'rFall', gh: 0 }, 'o'], [28, 'rFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: RN_LEG, pad: 24, dmg: 40, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'hit', sfx: 'K' }],
    ev: [[2, 'rnStep']],
  },
  // três chutes em tesoura subindo, a ōdachi erguida por um instante e o chute duplo que lança alto
  KCU: {
    name: 'Tesoura do Rōnin', s: 3, a: 26, r: 16, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'rcAirKickUp'], [2, { p: 'rTuck', gh: 0.3 }, 'o'],
      [4, { p: 'rcScissorA', gh: 0.8 }, 'snap'], [7, { p: 'rTuck' }, 'o'],
      [9, { p: 'rcScissorB', gh: 0.8 }, 'snap'], [12, { p: 'rTuck' }, 'o'],
      [14, { p: 'rcScissorA', gh: 0.8 }, 'snap'], [17, { p: 'rcSpread', gh: 0.2 }, 'o'], [20, { p: 'rcSpread', hd: 12 }],
      [22, { p: 'rcDoubleKick', gh: 1, rot: 4 }, 'snap'], [28, { p: 'rcDoubleKick', gh: 0.5, rot: -24 }],
      [45, { p: 'rFall', rot: 0, gh: 0 }, 'sine'],
    ],
    impulse: [[2, -700, 40], [12, -560, 20]],
    hits: [
      { f: 4, n: 3, seg: RC_FEET, pad: 22, dmg: 24, stun: 26, kb: [30, -480], akb: [30, -500], stop: 3, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 9, n: 3, seg: RC_FEET, pad: 22, dmg: 24, stun: 26, kb: [30, -480], akb: [30, -500], stop: 3, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 14, n: 3, seg: RC_FEET, pad: 22, dmg: 24, stun: 30, kb: [30, -480], akb: [30, -480], stop: 3, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 22, n: 5, seg: RC_FEET, pad: 24, dmg: 58, stun: 36, kb: [260, -1200], akb: [260, -1200], stop: 10, h: 'mid', fx: 'cutHuge', sfx: 'K', big: 2 },
    ],
    ev: [[17, 'iaiDraw'], [22, 'rnStep']],
    cancel: ['X'], cw: [23, 36],
  },

  // ---------- chute ← : contra-giro ----------
  // dispara girando e fisga o oponente com o calcanhar, trazendo-o de volta
  KB2: {
    name: 'Calcanhar do Rōnin', s: 6, a: 4, r: 18,
    anim: [[0, { p: 'rpBackKick', turn: 2 }], [3, { p: 'rpChamber', turn: 2.5, gh: 0.4 }, 'i2'], [6, { p: 'rcHookKick', turn: 3, gh: 0.9 }, 'snap'], [10, { p: 'rcHookKick', turn: 3.15, gh: 0.3 }], [17, { p: 'ready', turn: 4, gh: 0 }, 'o'], [28, { p: 'ready', turn: 4 }, 'sine']],
    vel: [[0, 0], [2, 960], [7, 360], [10, 0]],
    hits: [{ f: 6, n: 4, seg: RN_HEEL, pad: 22, dmg: 40, stun: 26, bstun: 13, kb: [0, 0], akb: [0, -300], pullTo: 80, stop: 5, h: 'high', fx: 'hit', sfx: 'K' }],
    ev: [[2, 'rnDash']],
  },
  // chute que prende, mortal por cima do oponente (os dois pés na cabeça dele no alto), coice do outro
  // lado e o iai que arremessa para o lado oposto
  KCB: {
    name: 'Roda do Rōnin', s: 3, a: 38, r: 14, multi: true,
    anim: [
      [0, 'rcHookKick'], [3, { p: 'rKick', gh: 0.7 }, 'snap'], [6, { p: 'rCrouch', gh: 0.2 }, 'o'],
      [9, { p: 'rTuck', gh: 0.5 }, 'o'], [13, { p: 'rcStompDown', gh: 1 }, 'snap'], [16, { p: 'rcStompDown', gh: 0.4 }],
      [18, { p: 'rTuck', rot: 180 }, 'o'], [21, { p: 'rTuck', rot: 330 }], [23, { p: 'rLand', rot: 360, gh: 0 }, 'o'],
      [25, { p: 'rpChamber', rot: 360, turn: 0.5 }, 'i2'], [27, { p: 'rpBackKick', rot: 360, turn: 1, gh: 0.8 }, 'snap'], [30, { p: 'rIaiW', rot: 360, turn: 2 }, 'o'],
      [33, { p: 'rIaiW', rot: 360, turn: 2, hip: [-20, -66], glow: 1 }], [36, { p: 'rIai', rot: 360, turn: 2, gh: 1 }, 'snap'],
      [42, { p: 'rIaiEnd', rot: 360, turn: 2, gh: 0.4 }, 'o'], [55, { p: 'ready', rot: 360, turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [2, 140], [5, 0], [25, 0], [27, 100], [32, 0], [35, 0], [36, 520], [40, 200], [43, 0]],
    noPush: [6, 24],
    script(M, F, O, f) { roninVault(M, F, O, f, 7, 15, 190, 86); },
    hits: [
      { f: 3, n: 3, seg: RN_LEG, pad: 20, dmg: 24, stun: 46, bstun: 12, kb: [0, 0], akb: [0, -560], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 13, n: 4, seg: RC_FEET, pad: 22, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -320], stop: 4, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 27, n: 3, seg: RN_HEEL, pad: 22, dmg: 26, stun: 26, bstun: 10, kb: [120, 0], akb: [120, -520], stop: 4, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 36, n: 5, seg: RN_LINE, pad: 22, dmg: 58, stun: 34, bstun: 16, kb: [1000, -240], akb: [1000, -260], wb: true, stop: 10, h: 'mid', fx: 'cutHuge', sfx: 'H', big: 2 },
    ],
    ev: [[6, 'rnStep'], [13, 'rnStep'], [36, 'iaiFlash']],
    cancel: ['X'], cw: [37, 50],
  },
});
