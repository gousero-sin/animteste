// Ceifador de Sangue — sequências de leve e de chute por direção (etapa 2 e combo fluido de cada direção). Todo combo fluido
// abre sangria com os cortes do meio e fecha numa COLHEITA (`reap: 1`, reaper.js): a última lâmina arranca a ferida inteira,
// que vira dano, vida e sangue no Cálice.
// Leve: → a foice marcha cortando e a Volta Completa manda o oponente para a parede; ↓ três cortes rasteiros, a lâmina
// fisga e ergue o oponente e a Ceifada o enterra no chão; ↑ no ar, três cortes e a Roda da Morte desce colhendo; ← um corte,
// some na névoa, reaparece atrás e varre para o outro lado.
// Chute: parado é a Dança do Coveiro (três botas, o gancho que arrasta de joelhos e a ceifada); → bota, joelhada, o gume
// curto, a voadora e a Volta Completa; ↓ a pá, a joelhada, a lâmina que sobe e fisga no ar e a Ceifada que enterra; ↑ tesoura
// no ar, o corte, o oponente pendurado na lâmina e a Foice Cadente; ← a bota, a névoa, o gancho do outro lado e a ceifa.
'use strict';

Object.assign(CHAR_DEFS.reaper.poses, cfPoses({
  // corte que sobe no ar (lâmina torcida)
  ccAirUpW: { hip: [0, -90], ln: 10, hd: 6, hF: [30, 24], hB: [-20, 20], fF: [24, -36], fB: [-14, -16], sa: 70, sg: 96, aux: 1 },
  ccAirUp: { hip: [0, -90], ln: -10, hd: -14, hF: [44, -30], hB: [-26, 10], fF: [24, -36], fB: [-14, -16], sa: -64, sg: 96, aux: 1 },
  // botas (a foice atrás, no braço)
  ccRound: { hip: [6, -86], ln: -24, hd: 8, hF: [-20, 0], hB: [-30, 20], fF: [96, -96], fB: [-10, 0], sa: -150, sg: 60 },
  ccVaultW: { hip: [6, -70], ln: 24, hd: -4, hF: [-10, 10], hB: [-30, 24], fF: [36, 0], fB: [-40, -10], sa: -150, sg: 60 },
  ccFlyKick: { hip: [16, -110], ln: -40, hd: 14, hF: [-24, -4], hB: [-30, -12], fF: [112, -96], fB: [86, -82], sa: -160, sg: 60 },
  ccScoopW: { hip: [-2, -52], ln: 24, hd: 2, hF: [-20, 20], hB: [-30, 30], fF: [30, 0], fB: [-36, 0], sa: -130, sg: 60 },
  ccScoop: { hip: [6, -60], ln: 20, hd: -12, hF: [-20, 20], hB: [-30, 30], fF: [82, -58], fB: [-42, 0], sa: -130, sg: 60 },
  ccAirKickUp: { hip: [0, -88], ln: -28, hd: -14, hF: [-20, -20], hB: [-30, -10], fF: [54, -156], fB: [-8, -40], sa: -150, sg: 60 },
  ccScissorA: { hip: [0, -88], ln: -20, hd: -8, hF: [-14, -30], hB: [-26, -10], fF: [80, -132], fB: [-24, -30], sa: -150, sg: 60 },
  ccScissorB: { hip: [0, -88], ln: -24, hd: -8, hF: [-14, -30], hB: [-26, -10], fF: [-10, -40], fB: [76, -140], sa: -150, sg: 60 },
  ccHookKick: { hip: [8, -90], ln: 26, hd: 10, hF: [-16, 10], hB: [-30, 24], fF: [22, 0], fB: [-106, -96], sa: -150, sg: 60 },
}));

// atravessa na névoa: reaparece do outro lado do oponente (longe dele, só chega perto)
function cfMistCross(M, F, O, gap) {
  const x0 = F.x;
  if (Math.abs(O.x - F.x) < 420) crossUp(M, F, O, gap);
  else { F.x = clamp(O.x - F.face * gap, -cfLim(), cfLim()); F.face = sgn(O.x - F.x) || F.face; }
  emit(M, 'mvfx', F, { name: 'cfMistOut', o: { x0, x1: F.x }, mv: F.mv });
}

Object.assign(MOVES.reaper, {
  // ---------- leve → : avanço ----------
  LF2: {
    name: 'Segundo Passo', s: 6, a: 3, r: 15,
    anim: [[0, 'cpLF'], [2, { p: 'cpLFW', gh: 0.3 }, 'o'], [6, { p: 'cpLF', hip: [26, -62], gh: 0.9 }, 'snap'], [9, { p: 'cpLF', gh: 0.3 }], [16, { p: 'cpLF', sa: -40, gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 3, seg: CF_SCL, pad: 17, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'cfCut', sfx: 'cfSlash', cut: 6 }],
    ev: [[2, 'cfStep'], [6, 'cfSwing']],
  },
  // marcha da foice: três cortes andando e a Volta Completa que colhe tudo e arremessa até a parede
  LCF: {
    name: 'Marcha da Foice', s: 4, a: 24, r: 28, multi: true,
    anim: [
      [0, 'cpLF'], [2, { p: 'cfL1W', gh: 0.2 }, 'o'], [4, { p: 'cfL1', gh: 1 }, 'snap'],
      [6, { p: 'cpLFW', gh: 0.2 }, 'o'], [8, { p: 'cpLF', gh: 1 }, 'snap'],
      [10, { p: 'cfL2W', gh: 0.2 }, 'o'], [12, { p: 'cfL2', gh: 1 }, 'snap'],
      [14, { p: 'cpSpinW', gh: 0.2 }, 'o'], [19, { p: 'cpSpinW', hip: [-14, -74], glow: 1 }], [23, { p: 'cpSpin', gh: 1, glow: 1 }, 'snap'],
      [30, { p: 'cpSpin', sa: -50, gh: 0.4 }], [42, { p: 'cpSpin', sa: -60, gh: 0 }, 'o'], [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 240], [13, 200], [14, 0], [19, 0], [21, 900], [26, 500], [30, 0]],
    hits: [
      { f: 4, n: 2, seg: CF_SCL, pad: 17, dmg: 18, stun: 22, bstun: 9, kb: [140, 0], stop: 3, h: 'mid', fx: 'cfCut', sfx: 'cfSlash', cut: 5 },
      { f: 8, n: 2, seg: CF_SCL, pad: 17, dmg: 18, stun: 22, bstun: 9, kb: [140, 0], stop: 3, h: 'mid', fx: 'cfCut', sfx: 'cfSlash', cut: 5 },
      { f: 12, n: 2, seg: CF_TW, pad: 19, dmg: 20, stun: 26, bstun: 10, kb: [110, 0], stop: 4, h: 'mid', fx: 'cfCut', sfx: 'cfSlash', cut: 6 },
      { f: 23, n: 5, seg: CF_SCL, pad: 20, dmg: 58, stun: 36, bstun: 16, kb: [1050, -240], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'cfCutHuge', sfx: 'cfHeavy', big: 2, reap: 1 },
    ],
    ev: [[2, 'cfStep'], [4, 'cfSwing'], [8, 'cfSwing'], [12, 'cfSwing'], [14, 'cfSpinStart'], [23, 'cfReapFlash']],
    cancel: ['X'], cw: [24, 48],
  },

  // ---------- leve ↓ : rasteira ----------
  LD2: {
    name: 'Ceifa Ajoelhada', s: 6, a: 3, r: 15,
    anim: [[0, 'cpLD'], [3, { p: 'cpLDW', gh: 0.3 }, 'o'], [6, { p: 'cpLD', hip: [18, -42], gh: 0.9 }, 'snap'], [9, { p: 'cpLD', gh: 0.3 }], [16, { p: 'cpLD', sa: -10, gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: CF_SCL, pad: 18, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'cfCut', sfx: 'cfSlash', cut: 6 }],
    ev: [[6, 'cfSwing']],
  },
  // cova aberta: duas ceifas nas canelas, a lâmina sobe e fisga o oponente no ar, a foice o leva por cima e a Ceifada o
  // enterra no chão colhendo a sangria
  LCD: {
    name: 'Cova Aberta', s: 4, a: 23, r: 29, multi: true,
    anim: [
      [0, 'cpLD'], [2, { p: 'cpLDW', gh: 0.2 }, 'o'], [4, { p: 'cpLD', gh: 1 }, 'snap'],
      [6, { p: 'cpHDW', gh: 0.2 }, 'o'], [9, { p: 'cpHD', gh: 1 }, 'snap'],
      [11, { p: 'cfHUW', gh: 0.2 }, 'o'], [13, { p: 'cfHUMid', gh: 1 }, 'snap'],
      [16, { p: 'cfHW', gh: 0.3 }, 'o'], [20, { p: 'cfHW', hip: [-20, -90], glow: 1 }], [22, { p: 'cfHHit', gh: 1, glow: 1 }, 'snap'],
      [28, { p: 'cfHHit', gh: 0.4 }], [34, { p: 'cfReapPull', gh: 0 }, 'o'], [44, 'cfHEnd'], [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 220], [10, 160], [12, 0], [21, 0], [22, 160], [24, 0]],
    script(M, F, O, f) { cfGrip(M, F, O, f, 14, 22, { mask: 4, joint: 'blade', dy: 70, k: 0.55 }); },
    hits: [
      { f: 4, n: 2, seg: CF_SCL, pad: 18, dmg: 16, stun: 22, bstun: 9, kb: [70, 0], stop: 3, h: 'low', fx: 'cfCut', sfx: 'cfSlash', cut: 5 },
      { f: 9, n: 2, seg: CF_SCL, pad: 18, dmg: 18, stun: 22, bstun: 10, kb: [60, 0], stop: 3, h: 'low', fx: 'cfCut', sfx: 'cfSlash', cut: 5 },
      { f: 13, n: 3, seg: CF_TW, pad: 20, dmg: 20, stun: 28, bstun: 10, kb: [40, -380], akb: [40, -380], stop: 4, h: 'mid', fx: 'cfHook', sfx: 'cfHook', cut: 6 },
      { f: 22, n: 5, seg: CF_SCL, pad: 22, dmg: 58, stun: 34, bstun: 16, kb: [80, 950], akb: [80, 1000], kd: true, gb: true, stop: 10, h: 'high', fx: 'cfCutHuge', sfx: 'cfHeavy', big: 2, reap: 1 },
    ],
    ev: [[4, 'cfSwing'], [9, 'cfSweepDust'], [13, 'cfRiseArc'], [16, 'cfRaise'], [22, 'scytheChop']],
    cancel: ['X'], cw: [27, 50],
  },

  // ---------- leve ↑ : lançador ----------
  LU2: {
    name: 'Salto Rubro', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'cpLU'], [2, { p: 'cfCrouch', gh: 0.2 }, 'o'], [4, { p: 'ccAirUpW', gh: 0.4 }, 'o'], [7, { p: 'ccAirUp', gh: 0.9 }, 'snap'], [11, { p: 'ccAirUp', gh: 0.3 }], [20, { p: CF_AIR, gh: 0 }, 'sine'], [30, CF_AIR]],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -780, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 520);
    },
    hits: [{ f: 7, n: 4, seg: CF_TW, pad: 20, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'cfCut', sfx: 'cfSlash', cut: 6 }],
    ev: [[3, 'cfStep'], [7, 'cfRiseArc']],
  },
  // lua pendurada: três cortes no ar, a Roda da Morte desce girando com o oponente e o crava no chão colhendo
  LCU: {
    name: 'Lua Pendurada', s: 3, a: 23, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'ccAirUp'], [1, { p: 'ccAirUpW', gh: 0.2 }, 'o'], [3, { p: 'ccAirUp', gh: 1 }, 'snap'],
      [5, { p: 'cfJW', gh: 0.2 }, 'o'], [7, { p: 'cfJL', gh: 1 }, 'snap'],
      [9, { p: 'ccAirUpW', gh: 0.2 }, 'o'], [11, { p: 'ccAirUp', gh: 1 }, 'snap'],
      [14, { p: 'cfTuck', gh: 0.3, glow: 1 }, 'o'], [16, { p: 'cfWheel', rot: 0, gh: 1, glow: 1 }, 'snap'], [19, { p: 'cfWheel', rot: 200, gh: 1 }, 'l'],
      [22, { p: 'cfWheel', rot: 360, gh: 1 }, 'l'], [28, { p: 'cfWheel', rot: 420, gh: 0.4 }], [40, { p: CF_AIR, rot: 360, gh: 0 }, 'sine'], [50, { p: CF_AIR, rot: 360 }],
    ],
    impulse: [[1, -640, 40], [14, -260, 20], [20, 1150, 40]],
    script(M, F, O, f) { cfGrip(M, F, O, f, 13, 22, { mask: 4, joint: 'hip', dy: 70, dx: 56, k: 0.5 }); },
    hits: [
      { f: 3, n: 2, seg: CF_TW, pad: 20, dmg: 18, stun: 26, kb: [30, -500], akb: [30, -500], stop: 3, h: 'mid', fx: 'cfCut', sfx: 'cfSlash', cut: 5 },
      { f: 7, n: 2, seg: CF_SC, pad: 20, dmg: 18, stun: 26, kb: [30, -480], akb: [30, -480], stop: 3, h: 'mid', fx: 'cfCut', sfx: 'cfSlash', cut: 5 },
      { f: 11, n: 2, seg: CF_TW, pad: 20, dmg: 20, stun: 28, kb: [30, -460], akb: [30, -460], stop: 3, h: 'mid', fx: 'cfHook', sfx: 'cfHook', cut: 6 },
      { f: 22, n: 5, seg: [CF_SC, ['hip', 'neck'], CF_LEG], pad: 24, dmg: 56, stun: 36, kb: [160, 900], akb: [160, 1000], gb: true, stop: 10, h: 'high', fx: 'cfCutHuge', sfx: 'cfHeavy', big: 2, reap: 1 },
    ],
    ev: [[3, 'cfRiseArc'], [7, 'cfSwing'], [11, 'cfRiseArc'], [16, 'cfWhirl'], [22, 'cfReapFlash']],
    cancel: ['X'], cw: [21, 34],
  },

  // ---------- leve ← : contra-giro ----------
  LB2: {
    name: 'Gancho de Volta', s: 8, a: 4, r: 17,
    anim: [[0, 'cpHop'], [2, { p: 'cfL3W', turn: 0.15 }, 'o'], [5, { p: 'cfL3W', turn: 0.85, gh: 0.6 }, 'i2'], [8, { p: 'cfL3', turn: 2, gh: 0.9 }, 'o'], [11, { p: 'cfL3', turn: 2, gh: 0.3 }], [15, { p: 'cfL3Pull', turn: 2, gh: 0.5 }, 'o'], [29, { p: 'ready', turn: 2, gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [8, 140], [10, 0]],
    hits: [{ f: 8, n: 4, seg: CF_SCL, pad: 20, dmg: 30, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'cfHook', sfx: 'cfHook', cut: 6 }],
    ev: [[8, 'cfYank']],
  },
  // travessia da névoa: um corte, some na névoa, reaparece atrás com o gancho, a volta do cabo e a ceifa que manda o
  // oponente embora do novo lado
  LCB: {
    name: 'Travessia da Névoa', s: 3, a: 23, r: 28, multi: true,
    anim: [
      [0, 'cfL3Pull'], [1, { p: 'cfL1W', gh: 0.2 }, 'o'], [3, { p: 'cfL1', gh: 1 }, 'snap'], [5, { p: 'cfMist', gh: 0 }, 'o'], [7, { p: 'cfMist', vis: 0 }, 'snap'],
      [9, { p: 'cfHookW', vis: 0 }], [10, { p: 'cfHookW', vis: 1, gh: 0.6 }, 'snap'], [11, { p: 'cfHook', gh: 1 }, 'snap'],
      [13, { p: 'cfL2W', gh: 0.2 }, 'o'], [15, { p: 'cfL2', gh: 1 }, 'snap'],
      [17, { p: 'cpSpinW', gh: 0.2 }, 'o'], [20, { p: 'cpSpinW', hip: [-14, -74], glow: 1 }], [22, { p: 'cpSpin', gh: 1, glow: 1 }, 'snap'],
      [28, { p: 'cpSpin', sa: -50, gh: 0.4 }], [40, { p: 'cpSpin', sa: -60, gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    vel: [[0, 0], [21, 0], [22, 260], [26, 0]],
    noPush: [5, 11],
    script(M, F, O, f) { if (f === 8) cfMistCross(M, F, O, 84); },
    hits: [
      { f: 3, n: 2, seg: CF_SCL, pad: 17, dmg: 18, stun: 40, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'cfCut', sfx: 'cfSlash', cut: 5 },
      { f: 11, n: 3, seg: CF_SCL, pad: 22, dmg: 22, stun: 36, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'cfHook', sfx: 'cfHook', cut: 6 },
      { f: 15, n: 2, seg: CF_TW, pad: 20, dmg: 20, stun: 30, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'cfCut', sfx: 'cfSlash', cut: 6 },
      { f: 22, n: 4, seg: CF_SCL, pad: 20, dmg: 56, stun: 34, bstun: 16, kb: [980, -240], akb: [980, -260], wb: true, stop: 10, h: 'mid', fx: 'cfCutHuge', sfx: 'cfHeavy', big: 2, reap: 1 },
    ],
    ev: [[3, 'cfSwing'], [5, 'cfMistIn'], [15, 'cfSwing'], [22, 'cfReapFlash']],
    cancel: ['X'], cw: [23, 46],
  },

  // ---------- chute parado ----------
  K2: {
    name: 'Segunda Bota', s: 7, a: 4, r: 17,
    anim: [[0, 'cfK'], [3, { p: 'cfKCh', gh: 0.2 }, 'o'], [7, { p: 'ccRound', gh: 0.7 }, 'snap'], [11, { p: 'ccRound', gh: 0.3 }], [18, { p: 'cfKCh', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: CF_LEG_HIP, pad: 20, dmg: 40, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'cfKick', sfx: 'cfKick' }],
  },
  // dança do coveiro: três botas, o gancho que arrasta o oponente de joelhos e a ceifada que colhe
  KC: {
    name: 'Dança do Coveiro', s: 3, a: 29, r: 22, multi: true,
    anim: [
      [0, 'ccRound'], [1, { p: 'cfKCh', gh: 0.2 }, 'o'], [3, { p: 'cfK', gh: 0.7 }, 'snap'],
      [5, { p: 'cpChamber', gh: 0.2 }, 'o'], [7, { p: 'ccRound', gh: 0.7 }, 'snap'],
      [9, { p: 'cpChamber', turn: 0.5 }, 'i2'], [11, { p: 'cpBackKick', turn: 1, gh: 0.8 }, 'snap'],
      [13, { p: 'cfL3W', turn: 1.6, gh: 0.2 }, 'i2'], [16, { p: 'cfL3', turn: 2, gh: 1 }, 'snap'], [19, { p: 'cfL3Pull', turn: 2, gh: 0.5 }, 'o'],
      [22, { p: 'cfHW', turn: 2, glow: 1, gh: 0.2 }, 'o'], [26, { p: 'cfHW', turn: 2, hip: [-20, -90], glow: 1 }], [28, { p: 'cfHHit', turn: 2, gh: 1, glow: 1 }, 'snap'],
      [34, { p: 'cfHHit', turn: 2, gh: 0.4 }], [44, { p: 'cfHEnd', turn: 2, gh: 0 }], [54, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [1, 220], [8, 120], [9, 0], [12, 120], [14, 0], [26, 0], [27, 200], [30, 0]],
    script(M, F, O, f) { cfGrip(M, F, O, f, 18, 26, { mask: 8, joint: 'hF', ground: true, dx: 78, k: 0.4 }); },
    hits: [
      { f: 3, n: 2, seg: CF_LEG_HIP, pad: 20, dmg: 22, stun: 22, bstun: 10, kb: [110, 0], stop: 4, h: 'mid', fx: 'cfKick', sfx: 'cfKick' },
      { f: 7, n: 2, seg: CF_LEG, pad: 22, dmg: 22, stun: 26, bstun: 10, kb: [90, 0], stop: 4, h: 'high', fx: 'cfKick', sfx: 'cfKick' },
      { f: 11, n: 2, seg: CF_HEEL_HIP, pad: 22, dmg: 22, stun: 26, bstun: 10, kb: [80, 0], stop: 4, h: 'mid', fx: 'cfKick', sfx: 'cfKick' },
      { f: 16, n: 3, seg: CF_SCL, pad: 22, dmg: 24, stun: 30, bstun: 12, kb: [40, 0], pullTo: 70, stop: 5, h: 'high', fx: 'cfHook', sfx: 'cfHook', cut: 8 },
      { f: 28, n: 4, seg: CF_SCL, pad: 22, dmg: 54, stun: 34, bstun: 16, kb: [560, -640], akb: [560, -660], stop: 10, h: 'high', fx: 'cfCutHuge', sfx: 'cfHeavy', big: 2, reap: 1 },
    ],
    ev: [[16, 'cfYank'], [22, 'cfRaise'], [28, 'scytheChop']],
    cancel: ['X'], cw: [29, 46],
  },

  // ---------- chute → : avanço ----------
  KF2: {
    name: 'Bota em Corrida', s: 7, a: 5, r: 18,
    anim: [[0, 'cpSideKick'], [3, { p: 'ccVaultW', gh: 0.3 }, 'o'], [7, { p: 'ccFlyKick', gh: 0.8 }, 'snap'], [12, { p: 'ccFlyKick', gh: 0.3 }], [19, { p: 'cfLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 780], [10, 520], [14, 0]],
    impulse: [[4, -420]],
    hits: [{ f: 7, n: 5, seg: [CF_LEG, CF_HEEL], pad: 22, dmg: 42, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'mid', fx: 'cfKick', sfx: 'cfKick' }],
    ev: [[3, 'cfStep']],
  },
  // marcha do coveiro: bota, joelhada, o gume curto (sangria), a voadora e a Volta Completa que colhe e arremessa
  KCF: {
    name: 'Marcha do Coveiro', s: 3, a: 23, r: 30, multi: true,
    anim: [
      [0, 'ccFlyKick'], [1, { p: 'cpCrane', gh: 0.2 }, 'o'], [3, { p: 'cpSideKick', gh: 0.7 }, 'snap'],
      [5, { p: 'cpKneeW', gh: 0.2 }, 'o'], [7, { p: 'cpKnee', fF: [50, -64], gh: 0.7 }, 'snap'],
      [9, { p: 'cfL1W', gh: 0.2 }, 'o'], [11, { p: 'cfL1', gh: 1 }, 'snap'],
      [13, { p: 'ccVaultW', gh: 0.2 }, 'o'], [17, { p: 'ccFlyKick', gh: 1 }, 'snap'],
      [19, { p: 'cpSpinW', glow: 1, gh: 0.2 }, 'o'], [22, { p: 'cpSpin', gh: 1, glow: 1 }, 'snap'], [28, { p: 'cpSpin', sa: -50, gh: 0.3 }],
      [40, { p: 'cfLand', gh: 0 }, 'o'], [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 260], [12, 220], [13, 0], [15, 620], [22, 380], [26, 0]],
    impulse: [[14, -480]],
    hits: [
      { f: 3, n: 2, seg: CF_LEG_HIP, pad: 20, dmg: 22, stun: 20, bstun: 10, kb: [140, 0], stop: 4, h: 'mid', fx: 'cfKick', sfx: 'cfKick' },
      { f: 7, n: 2, seg: ['hip', 'kF', 'fF'], pad: 22, dmg: 20, stun: 20, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'cfKick', sfx: 'cfKick' },
      { f: 11, n: 2, seg: CF_SCL, pad: 18, dmg: 20, stun: 24, bstun: 10, kb: [130, 0], stop: 4, h: 'high', fx: 'cfCut', sfx: 'cfSlash', cut: 8 },
      { f: 17, n: 3, seg: [CF_LEG, CF_HEEL], pad: 22, dmg: 24, stun: 26, bstun: 10, kb: [110, 0], akb: [110, -300], stop: 4, h: 'mid', fx: 'cfKick', sfx: 'cfKick' },
      { f: 22, n: 4, seg: CF_SCL, pad: 20, dmg: 56, stun: 36, bstun: 16, kb: [1050, -260], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'cfCutHuge', sfx: 'cfHeavy', big: 2, reap: 1 },
    ],
    ev: [[13, 'cfStep'], [19, 'cfSpinStart'], [22, 'cfReapFlash']],
    cancel: ['X'], cw: [23, 50],
  },

  // ---------- chute ↓ : rasteira ----------
  KD2: {
    name: 'Pá da Cova', s: 5, a: 4, r: 17,
    anim: [[0, 'cfKD'], [2, { p: 'ccScoopW', gh: 0.2 }, 'o'], [5, { p: 'ccScoop', gh: 0.8 }, 'snap'], [9, { p: 'ccScoop', gh: 0.3 }], [16, { p: 'ccScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: CF_LEG, pad: 22, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'cfKick', sfx: 'cfKick' }],
  },
  // enterro: a pá levanta, a joelhada mantém no ar, a lâmina sobe e fisga o oponente lá em cima e a Ceifada o enterra
  KCD: {
    name: 'Enterro', s: 3, a: 22, r: 31, multi: true,
    anim: [
      [0, 'ccScoop'], [1, { p: 'ccScoopW', gh: 0.2 }, 'o'], [3, { p: 'ccScoop', gh: 0.8 }, 'snap'],
      [5, { p: 'cpKneeW', gh: 0.2 }, 'o'], [7, { p: 'cpKnee', gh: 0.8 }, 'snap'],
      [9, { p: 'cfHUW', gh: 0.2 }, 'o'], [11, { p: 'cfHUMid', gh: 1 }, 'snap'],
      [14, { p: 'cfHW', gh: 0.3 }, 'o'], [18, { p: 'cfHW', hip: [-20, -90], glow: 1 }], [20, { p: 'cfHHit', gh: 1, glow: 1 }, 'snap'],
      [26, { p: 'cfHHit', gh: 0.4 }], [32, { p: 'cfReapPull', gh: 0 }, 'o'], [44, 'cfHEnd'], [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 240], [8, 120], [9, 0], [19, 0], [20, 160], [22, 0]],
    script(M, F, O, f) { cfGrip(M, F, O, f, 12, 20, { mask: 4, joint: 'blade', dy: 70, k: 0.55 }); },
    hits: [
      { f: 3, n: 2, seg: CF_LEG, pad: 22, dmg: 24, stun: 26, bstun: 10, kb: [30, -300], akb: [30, -280], stop: 4, h: 'low', fx: 'cfKick', sfx: 'cfKick' },
      { f: 7, n: 2, seg: CF_LEG_HIP, pad: 22, dmg: 26, stun: 26, bstun: 10, kb: [40, -320], akb: [40, -320], stop: 4, h: 'mid', fx: 'cfKick', sfx: 'cfKick' },
      { f: 11, n: 2, seg: CF_TW, pad: 22, dmg: 26, stun: 28, bstun: 10, kb: [20, -300], akb: [20, -300], stop: 4, h: 'mid', fx: 'cfHook', sfx: 'cfHook', cut: 8 },
      { f: 20, n: 5, seg: CF_SCL, pad: 22, dmg: 60, stun: 34, bstun: 16, kb: [80, 950], akb: [80, 1000], kd: true, gb: true, stop: 10, h: 'high', fx: 'cfCutHuge', sfx: 'cfHeavy', big: 2, reap: 1 },
    ],
    ev: [[14, 'cfRaise'], [20, 'scytheChop']],
    cancel: ['X'], cw: [25, 50],
  },

  // ---------- chute ↑ : lançador ----------
  KU2: {
    name: 'Subida do Coveiro', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'cpKnee'], [2, { p: 'cfTuck', gh: 0.3 }, 'o'], [6, { p: 'ccAirKickUp', gh: 0.8 }, 'snap'], [10, { p: 'ccAirKickUp', gh: 0.3 }], [18, { p: CF_AIR, gh: 0 }, 'o'], [28, CF_AIR]],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: CF_LEG, pad: 24, dmg: 40, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'cfKick', sfx: 'cfKick' }],
    ev: [[2, 'cfStep']],
  },
  // forca: tesoura no ar, um corte, o oponente pendurado na lâmina e a Foice Cadente que o crava no chão colhendo
  KCU: {
    name: 'Forca', s: 3, a: 23, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'ccAirKickUp'], [1, { p: 'cfTuck', gh: 0.3 }, 'o'], [3, { p: 'ccScissorA', gh: 0.8 }, 'snap'],
      [5, { p: 'cfTuck' }, 'o'], [7, { p: 'ccScissorB', gh: 0.8 }, 'snap'],
      [9, { p: 'cfJW', gh: 0.2 }, 'o'], [11, { p: 'cfJL', gh: 1 }, 'snap'],
      [14, { p: 'cfJHW', glow: 1, gh: 0.3 }, 'o'], [18, { p: 'cfJHW', glow: 1 }], [21, { p: 'cfJH', gh: 1, glow: 1 }, 'snap'],
      [26, { p: 'cfJH', gh: 0.4 }], [40, { p: CF_AIR, gh: 0 }, 'sine'], [50, CF_AIR],
    ],
    impulse: [[1, -680, 40], [14, -260, 20], [21, 1100, 40]],
    script(M, F, O, f) { cfGrip(M, F, O, f, 12, 20, { mask: 4, joint: 'blade', dy: 80, k: 0.5 }); },
    hits: [
      { f: 3, n: 2, seg: [CF_LEG, CF_HEEL], pad: 22, dmg: 24, stun: 26, kb: [30, -500], akb: [30, -500], stop: 3, h: 'mid', fx: 'cfKick', sfx: 'cfKick' },
      { f: 7, n: 2, seg: [CF_LEG, CF_HEEL], pad: 22, dmg: 24, stun: 26, kb: [30, -500], akb: [30, -500], stop: 3, h: 'mid', fx: 'cfKick', sfx: 'cfKick' },
      { f: 11, n: 3, seg: CF_SC, pad: 20, dmg: 26, stun: 30, kb: [30, -520], akb: [30, -520], stop: 4, h: 'mid', fx: 'cfHook', sfx: 'cfHook', cut: 8 },
      { f: 21, n: 5, seg: CF_SC, pad: 22, dmg: 58, stun: 36, kb: [160, 900], akb: [160, 1000], gb: true, stop: 10, h: 'high', fx: 'cfCutHuge', sfx: 'cfHeavy', big: 2, reap: 1 },
    ],
    ev: [[11, 'cfSwing'], [14, 'cfRaise'], [21, 'cfReapFlash']],
    cancel: ['X'], cw: [22, 36],
  },

  // ---------- chute ← : contra-giro ----------
  KB2: {
    name: 'Calcanhar Fisgador', s: 6, a: 4, r: 18,
    anim: [[0, { p: 'cpBackKick', turn: 2 }], [3, { p: 'cpChamber', turn: 2.5, gh: 0.4 }, 'i2'], [6, { p: 'ccHookKick', turn: 3, gh: 0.9 }, 'snap'], [10, { p: 'ccHookKick', turn: 3.15, gh: 0.3 }], [17, { p: 'ready', turn: 4, gh: 0 }, 'o'], [28, { p: 'ready', turn: 4 }, 'sine']],
    vel: [[0, 0], [2, 960], [7, 360], [10, 0]],
    hits: [{ f: 6, n: 4, seg: CF_HEEL, pad: 22, dmg: 40, stun: 26, bstun: 13, kb: [0, 0], akb: [0, -300], pullTo: 80, stop: 5, h: 'high', fx: 'cfKick', sfx: 'cfKick' }],
    ev: [[2, 'cfStep']],
  },
  // passo da meia-noite: a bota, a névoa, o gancho do outro lado, a bota alta e a ceifa que colhe e manda o oponente embora
  KCB: {
    name: 'Passo da Meia-Noite', s: 3, a: 25, r: 26, multi: true,
    anim: [
      [0, 'ccHookKick'], [1, { p: 'cfKCh', gh: 0.2 }, 'o'], [3, { p: 'cfK', gh: 0.7 }, 'snap'], [5, { p: 'cfMist', gh: 0 }, 'o'], [7, { p: 'cfMist', vis: 0 }, 'snap'],
      [9, { p: 'cfHookW', vis: 0 }], [10, { p: 'cfHookW', vis: 1, gh: 0.6 }, 'snap'], [12, { p: 'cfHook', gh: 1 }, 'snap'],
      [14, { p: 'cpChamber', gh: 0.2 }, 'o'], [16, { p: 'ccRound', fF: [86, -110], gh: 0.8 }, 'snap'],
      [19, { p: 'cpSpinW', gh: 0.2 }, 'o'], [22, { p: 'cpSpinW', hip: [-14, -74], glow: 1 }], [24, { p: 'cpSpin', gh: 1, glow: 1 }, 'snap'],
      [30, { p: 'cpSpin', sa: -50, gh: 0.4 }], [42, { p: 'cpSpin', sa: -60, gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    vel: [[0, 0], [23, 0], [24, 260], [28, 0]],
    noPush: [5, 11],
    script(M, F, O, f) { if (f === 8) cfMistCross(M, F, O, 80); },
    hits: [
      { f: 3, n: 2, seg: CF_LEG_HIP, pad: 20, dmg: 24, stun: 40, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'cfKick', sfx: 'cfKick' },
      { f: 12, n: 2, seg: CF_SCL, pad: 22, dmg: 26, stun: 36, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'cfHook', sfx: 'cfHook', cut: 8 },
      { f: 16, n: 2, seg: CF_LEG, pad: 24, dmg: 24, stun: 30, bstun: 10, kb: [20, -420], akb: [20, -420], stop: 4, h: 'high', fx: 'cfKick', sfx: 'cfKick' },
      { f: 24, n: 4, seg: CF_SCL, pad: 22, dmg: 58, stun: 34, bstun: 16, kb: [980, -260], akb: [980, -260], wb: true, stop: 10, h: 'mid', fx: 'cfCutHuge', sfx: 'cfHeavy', big: 2, reap: 1 },
    ],
    ev: [[5, 'cfMistIn'], [24, 'cfReapFlash']],
    cancel: ['X'], cw: [25, 48],
  },
});
