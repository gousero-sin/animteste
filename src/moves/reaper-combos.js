// Ceifador de Sangue — sequências de leve e de chute por direção (etapa 2 e combo fluido de cada direção).
// A foice faz o trabalho: avança ceifando, fisga os pés, sobe em roda atrás do oponente e, com a
// corrente, joga o oponente por cima do ombro. Os chutes são de carrasco: joelhadas, coices e machado.
'use strict';

Object.assign(CHAR_DEFS.reaper.poses, {
  // foice
  rHookFwd: { hip: [6, -74], ln: 14, hd: -2, hF: [64, -6], hB: [-28, 26], fF: [54, 0], fB: [-44, 0], spear: 1, sa: 2, sg: 26, sb: -1 },
  rYank: { hip: [-20, -72], ln: -16, hd: 8, hF: [30, 6], hB: [-30, 22], fF: [30, 0], fB: [-52, 0], spear: 1, sa: -4, sg: 26, sb: -1 },
  rHookLow: { hip: [-6, -58], ln: 18, hd: 0, hF: [58, 34], hB: [-26, 30], fF: [46, 0], fB: [-46, 0], spear: 1, sa: 22, sg: 26, sb: -1 },
  rYankUp: { hip: [-18, -76], ln: -14, hd: -10, hF: [34, -24], hB: [-30, 16], fF: [32, 0], fB: [-50, 0], spear: 1, sa: -36, sg: 30, sb: -1 },
  rOverhead: { hip: [-12, -84], ln: -26, hd: -16, hF: [-4, -66], hB: [-26, -10], fF: [34, 0], fB: [-40, 0], spear: 1, sa: -158, sg: 46, sb: -1 },
  rThrowDown: { hip: [6, -62], ln: 38, hd: 14, hF: [-26, 30], hB: [-30, 24], fF: [44, 0], fB: [-42, 0], spear: 1, sa: 150, sg: 40, sb: -1 },
  rReapWide: { hip: [26, -60], ln: 30, hd: -6, hF: [72, -2], hB: [-34, 18], fF: [70, 0], fB: [-54, 0], spear: 1, sa: 14, sg: 28, sb: -1 },
  rKneelSlash: { hip: [8, -38], ln: 40, hd: -12, hF: [60, 46], hB: [-22, 36], fF: [52, 0], fB: [-34, 0], spear: 1, sa: 6, sg: 36, sb: -1 },
  rLeapSlash: { hip: [10, -90], ln: 6, hd: -10, hF: [60, -36], hB: [-26, 18], fF: [30, -36], fB: [-12, -20], spear: 1, sa: -50, sg: 40, sb: -1 },
  rLeapSlash2: { hip: [4, -92], ln: -12, hd: -16, hF: [40, -66], hB: [-28, 16], fF: [24, -40], fB: [-12, -24], spear: 1, sa: -112, sg: 44, sb: -1 },
  rCrescent: { hip: [0, -88], ln: -24, hd: -6, hF: [16, 6], hB: [-38, 8], fF: [66, -150], fB: [-10, 0], spear: 1, sa: -100, sg: 40, sb: -1 },
  // chutes
  rRoundhouse: { hip: [-8, -90], ln: -28, hd: 10, hF: [14, 12], hB: [-40, 4], fF: [88, -112], fB: [-6, 0], spear: 1, sa: -110, sg: 40, sb: -1 },
  rLegSweep: { hip: [-6, -40], ln: 34, hd: -8, hF: [20, 40], hB: [-6, 44], fF: [98, -10], fB: [-30, 0], spear: 1, sa: 120, sg: 40, sb: -1 },
  rLegSweepB: { hip: [6, -40], ln: 34, hd: -8, hF: [20, 40], hB: [-6, 44], fF: [30, 0], fB: [-98, -10], spear: 1, sa: 120, sg: 40, sb: -1 },
  rAxeUp: { hip: [-4, -92], ln: -20, hd: -6, hF: [20, 0], hB: [-36, 10], fF: [44, -176], fB: [-8, 0], spear: 1, sa: -100, sg: 40, sb: -1 },
  rAxeDown: { hip: [8, -78], ln: 20, hd: 8, hF: [26, 16], hB: [-34, 18], fF: [74, -40], fB: [-14, 0], spear: 1, sa: -70, sg: 40, sb: -1 },
  rDropkick: { hip: [0, -96], ln: -70, hd: 30, hF: [-20, -6], hB: [-40, 6], fF: [92, -96], fB: [84, -82], spear: 1, sa: 170, sg: 40, sb: -1 },
  rFlipKick: { hip: [0, -90], ln: -40, hd: 20, hF: [10, 20], hB: [-30, 10], fF: [40, -190], fB: [-10, -60], spear: 1, sa: 150, sg: 40, sb: -1 },
  rHookKick: { hip: [-6, -90], ln: 26, hd: 10, hF: [20, 30], hB: [-10, 30], fF: [16, 0], fB: [-96, -100], spear: 1, sa: 150, sg: 40, sb: -1 },
  // coice duplo apoiado na foice cravada (usado de costas: turn 1)
  rMule: { hip: [-4, -82], ln: 62, hd: 16, hF: [40, 30], hB: [34, 34], fF: [-98, -72], fB: [-90, -58], spear: 1, sa: 76, sg: 30, sbw: 1, sb: 44 },
});

const RC_LEG = ['kF', 'fF'], RC_LEGB = ['kB', 'fB'], RC_LEGS = [['kF', 'fF'], ['kB', 'fB']];

Object.assign(MOVES.reaper, {
  // → leve ×2: avança com um corte diagonal de cima para baixo
  LF2: {
    name: 'Corte Cruzado', s: 6, a: 3, r: 17,
    anim: [[0, 'rLunge'], [3, { p: 'rChopHigh', hip: [8, -80] }, 'o'], [6, { p: 'rChop', gh: 0.6 }, 'snap'], [9, { p: 'rChop', gh: 0.2 }], [16, { p: 'rChop', hip: [14, -62], gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 560], [7, 200], [10, 0]],
    hits: [{ f: 6, n: 3, seg: R_SC, pad: 18, dmg: 32, stun: 21, bstun: 12, kb: [200, 0], stop: 4, h: 'high', fx: 'slash', sfx: 'slash', ls: 0.15 }],
  },
  // → leve ×3: cortes de ida e volta andando, um giro inteiro e a ceifada que arremessa longe
  LCF: {
    name: 'Ceifa em Marcha', s: 3, a: 42, r: 18, multi: true,
    anim: [
      [0, 'ready'], [2, { p: 'rWindBack', hip: [6, -74] }, 'o'], [4, { p: 'rSlash', gh: 0.7 }, 'snap'],
      [7, { p: 'rLow', sa: 40, gh: 0.2 }, 'o'], [9, { p: 'rBack', gh: 0.7 }, 'snap'],
      [12, { p: 'rChopHigh', gh: 0.2 }, 'o'], [14, { p: 'rChop', gh: 0.7 }, 'snap'],
      [18, { p: 'rWindBack', turn: 0.1, gh: 0.3 }, 'o'], [21, { p: 'rSpinWide', turn: 0.7, sa: 80, gh: 0.8 }, 'i2'],
      [24, { p: 'rSpinWide', turn: 1.3, sa: 220, gh: 1 }], [27, { p: 'rSpinWide', turn: 1.9, sa: 350, gh: 0.8 }],
      [31, { p: 'rWindBack', turn: 2, sa: 210, gh: 0.3 }, 'o'], [37, { p: 'rWindBack', turn: 2, sa: 210, hip: [-14, -76], gh: 0 }],
      [41, { p: 'rReapWide', turn: 2, sa: 374, gh: 1 }, 'snap'], [46, { p: 'rReapWide', turn: 2, sa: 380, gh: 0.4 }],
      [52, { p: 'rReapWide', turn: 2, sa: 380, hip: [20, -64], gh: 0 }, 'o'], [63, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [2, 260], [16, 220], [20, 140], [28, 160], [33, 0], [39, 0], [41, 720], [46, 120], [49, 0]],
    hits: [
      { f: 4, n: 2, seg: R_SC, pad: 16, dmg: 20, stun: 18, bstun: 10, kb: [80, 0], stop: 3, h: 'mid', fx: 'slash', sfx: 'slash', ls: 0.15 },
      { f: 9, n: 2, seg: R_SC, pad: 16, dmg: 20, stun: 18, bstun: 10, kb: [80, 0], stop: 3, h: 'mid', fx: 'slash', sfx: 'slash', ls: 0.15 },
      { f: 14, n: 3, seg: R_SC, pad: 16, dmg: 22, stun: 22, bstun: 10, kb: [90, 0], stop: 3, h: 'high', fx: 'blood', sfx: 'slash', ls: 0.15 },
      { f: 22, n: 5, seg: R_ALL, pad: 18, dmg: 22, stun: 26, bstun: 12, kb: [60, 0], stop: 4, h: 'mid', fx: 'blood', sfx: 'slash', ls: 0.15 },
      { f: 41, n: 5, seg: R_SC, pad: 20, dmg: 46, stun: 30, bstun: 16, kb: [820, -420], akb: [820, -420], wb: true, stop: 10, h: 'mid', fx: 'bloodHuge', sfx: 'H', big: 2, ls: 0.3 },
    ],
    ev: [[21, 'reapWind'], [41, 'bloodGeyser']],
    cancel: ['X'], cw: [45, 56],
  },
  // ↓ leve ×2: ajoelha e passa a lâmina rente ao chão
  LD2: {
    name: 'Ceifa Ajoelhada', s: 6, a: 3, r: 16,
    anim: [[0, 'rSweepLow'], [3, { p: 'rLow', sa: -30, hip: [-8, -52] }, 'o'], [6, { p: 'rKneelSlash', gh: 0.6 }, 'snap'], [9, { p: 'rKneelSlash', gh: 0.2 }], [15, { p: 'rKneelSlash', hip: [4, -42], gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: R_SC, pad: 16, dmg: 30, stun: 21, bstun: 12, kb: [150, 0], stop: 4, h: 'low', fx: 'slash', sfx: 'slash', ls: 0.12 }],
  },
  // ↓ leve ×3: ceifas rasteiras, fisga os pés, ergue a foice e crava o oponente no chão
  LCD: {
    name: 'Colheita Rasteira', s: 3, a: 32, r: 20, multi: true,
    anim: [
      [0, 'rKneelSlash'], [2, { p: 'rLow', sa: 60 }, 'o'], [4, { p: 'rSweepLow', gh: 0.7 }, 'snap'],
      [7, { p: 'rLow', sa: -20, hip: [-8, -50] }, 'o'], [9, { p: 'rKneelSlash', gh: 0.7 }, 'snap'],
      [13, { p: 'rHookLow', gh: 0.4 }, 'o'], [15, { p: 'rHookLow', gh: 0.6 }], [18, { p: 'rYankUp', gh: 0.4 }, 'o'],
      [23, { p: 'rChopHigh', hip: [-10, -90], sa: -150, gh: 0 }, 'o'], [27, { p: 'rChopHigh', hip: [-10, -92], sa: -160 }],
      [29, { p: 'rExecute', gh: 1 }, 'snap'], [34, { p: 'rExecute', gh: 0.4 }], [42, { p: 'rExecute', hip: [16, -58], gh: 0 }], [55, 'ready', 'sine'],
    ],
    vel: [[0, 0], [3, 220], [12, 140], [16, 0], [26, 0], [28, 260], [31, 0]],
    hits: [
      { f: 4, n: 2, seg: R_SC, pad: 16, dmg: 20, stun: 20, bstun: 10, kb: [60, 0], stop: 3, h: 'low', fx: 'slash', sfx: 'slash', ls: 0.12 },
      { f: 9, n: 2, seg: R_SC, pad: 16, dmg: 20, stun: 22, bstun: 10, kb: [60, 0], stop: 3, h: 'low', fx: 'slash', sfx: 'slash', ls: 0.12 },
      { f: 15, n: 4, seg: R_SC, pad: 18, dmg: 22, stun: 30, bstun: 12, kb: [0, -600], akb: [0, -420], pullTo: 70, stop: 4, h: 'low', fx: 'blood', sfx: 'chainHit', ls: 0.15 },
      { f: 29, n: 5, seg: R_SC, pad: 20, dmg: 50, stun: 30, bstun: 16, kb: [140, -300], akb: [140, 1000], gb: true, stop: 10, h: 'high', fx: 'bloodHuge', sfx: 'H', big: 2, ls: 0.3 },
    ],
    ev: [[29, 'scytheChop']],
    proj: [[30, 'bloodRing']],
    cancel: ['X'], cw: [33, 44],
  },
  // ↑ leve ×2: salta atrás do oponente lançado num corte ascendente
  LU2: {
    name: 'Salto Rubro', s: 6, a: 4, r: 24, landEnds: true, landLag: 6,
    anim: [[0, 'rUpper'], [3, { p: 'rCrouch', sa: 60 }, 'o'], [6, { p: 'rLeapSlash', gh: 0.7 }, 'snap'], [10, { p: 'rLeapSlash2', gh: 0.3 }, 'o'], [20, { p: R_CARRY, gh: 0 }, 'o'], [34, R_FALL, 'sine']],
    vel: [[0, 0], [4, 0], [5, 240], [14, 120], [24, 60]],
    impulse: [[5, -760]],
    hits: [{ f: 6, n: 4, seg: R_SC, pad: 18, dmg: 32, stun: 26, bstun: 12, kb: [60, -700], akb: [60, -640], stop: 4, h: 'high', fx: 'blood', sfx: 'slash', ls: 0.15 }],
  },
  // ↑ leve ×3: vira uma roda de lâminas no ar e desce empalando o oponente no chão
  LCU: {
    name: 'Lua Sangrenta', s: 3, a: 33, r: 14, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, R_CARRY], [2, { p: 'rWheel', rot: 0, gh: 0.6 }, 'o'], [6, { p: 'rWheel', rot: 180, gh: 1 }, 'l'], [10, { p: 'rWheel', rot: 360, gh: 1 }, 'l'],
      [14, { p: 'rWheel', rot: 540, gh: 1 }, 'l'], [18, { p: 'rWheel', rot: 720, gh: 0.6 }, 'l'],
      [22, { p: 'rAirWind', rot: 720, sa: -170, gh: 0.2 }, 'o'], [26, { p: 'rStake', rot: 720, gh: 1 }, 'snap'], [40, { p: 'rStake', rot: 720, gh: 0.5 }], [50, { ...R_FALL, rot: 720, gh: 0 }, 'sine'],
    ],
    impulse: [[1, -760], [19, -420], [26, 1500]],
    // persegue o oponente no ar e fica por cima dele para o mergulho
    script(M, F, O, f) { if (f < 26) F.vx = clamp((O.x - F.face * 70 - F.x) * 7, -480, 480); },
    hits: [
      { f: 2, n: 3, seg: R_ALL, pad: 18, dmg: 22, stun: 24, bstun: 10, kb: [30, -420], akb: [30, -300], stop: 3, h: 'high', fx: 'slash', sfx: 'slash', ls: 0.15 },
      { f: 10, n: 3, seg: R_ALL, pad: 18, dmg: 22, stun: 24, bstun: 10, kb: [30, -420], akb: [30, -280], stop: 3, h: 'high', fx: 'slash', sfx: 'slash', ls: 0.15 },
      { f: 18, n: 3, seg: R_ALL, pad: 18, dmg: 24, stun: 26, bstun: 10, kb: [30, -420], akb: [30, -240], stop: 4, h: 'high', fx: 'blood', sfx: 'slash', ls: 0.15 },
      { f: 26, n: 10, seg: R_SC, pad: 22, dmg: 50, stun: 30, bstun: 16, kb: [140, -300], akb: [140, 1150], gb: true, stop: 10, h: 'high', fx: 'bloodHuge', sfx: 'H', big: 2, ls: 0.35 },
    ],
    ev: [[2, 'reapWind']],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'bloodRing', {}); },
    cancel: ['X'], cw: [30, 40],
  },
  // ← leve ×2: gira a foice inteira e fisga o oponente de volta para perto
  LB2: {
    name: 'Foice Giratória', s: 8, a: 5, r: 18,
    anim: [[0, 'rYank'], [3, { p: 'rWindBack', turn: 0.15 }, 'o'], [6, { p: 'rSpinWide', turn: 0.75, sa: 120, gh: 0.6 }, 'i2'], [8, { p: 'rSpinWide', turn: 1.15, sa: 200, gh: 1 }],
      [11, { p: 'rSpinWide', turn: 1.7, sa: 300, gh: 0.8 }], [13, { p: 'rHookFwd', turn: 2, sa: 362, gh: 0.4 }, 'o'], [17, { p: 'rYank', turn: 2, sa: 356, gh: 0 }, 'o'], [31, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 300], [12, 120], [14, 0]],
    hits: [{ f: 8, n: 5, seg: R_ALL, pad: 20, dmg: 32, stun: 26, bstun: 14, kb: [0, 0], pullTo: 70, stop: 5, h: 'mid', fx: 'blood', sfx: 'slash', ls: 0.15 }],
    ev: [[6, 'reapWind']],
  },
  // ← leve ×3: fisga, puxa, joga o oponente por cima do ombro e ceifa do outro lado
  LCB: {
    name: 'Arremesso do Ceifador', s: 3, a: 46, r: 18, multi: true,
    anim: [
      [0, 'rYank'], [2, { p: 'rWindBack' }, 'o'], [4, { p: 'rHookFwd', gh: 0.6 }, 'snap'], [8, { p: 'rYank', gh: 0.3 }, 'o'],
      [11, { p: 'rHookFwd', gh: 0.2 }, 'o'], [13, { p: 'rHookFwd', hip: [0, -76], gh: 0.6 }], [17, { p: 'rOverhead', gh: 0.8 }, 'i2'], [23, { p: 'rThrowDown', gh: 0.6 }, 'o'],
      [30, { p: 'rWindBack', gh: 0 }, 'sine'], [38, { p: 'rWindBack', hip: [-14, -76] }],
      [43, { p: 'rReapWide', gh: 1 }, 'snap'], [48, { p: 'rReapWide', gh: 0.4 }], [54, { p: 'rReapWide', hip: [18, -64], gh: 0 }, 'o'], [67, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 120], [6, 0], [8, -140], [11, 0], [40, 0], [42, 640], [47, 80], [50, 0]],
    script(M, F, O, f) {
      // arco por cima do ombro: o corpo fisgado passa por cima da cabeça e cai atrás do ceifador
      if (f >= 16 && f <= 30 && (F.hitMask & 4) && O.st === 'juggle') {
        const u = Ease.sine((f - 16) / 14);
        O.x = F.x + F.face * lerp(72, -140, u);
        O.y = Math.min(-2, lerp(-70, -10, u) - 220 * Math.sin(Math.PI * u));
        O.vx = -F.face * 600; O.vy = f === 30 ? 900 : 0;
      }
      // vira para o lado onde o oponente caiu
      if (f === 31) F.face = -F.face;
    },
    hits: [
      { f: 4, n: 3, seg: R_SC, pad: 18, dmg: 22, stun: 30, bstun: 12, kb: [0, 0], pullTo: 75, stop: 4, h: 'mid', fx: 'blood', sfx: 'chainHit', ls: 0.15 },
      { f: 9, n: 2, seg: R_SC, pad: 18, dmg: 18, stun: 30, bstun: 12, kb: [0, 0], pullTo: 60, stop: 3, h: 'mid', fx: 'slash', sfx: 'slash', ls: 0.15 },
      { f: 13, n: 3, seg: R_SC, pad: 22, dmg: 26, stun: 46, bstun: 14, kb: [-100, -600], akb: [-100, -600], gb: true, stop: 5, h: 'mid', fx: 'bloodBig', sfx: 'H', ls: 0.15, big: 1 },
      { f: 43, n: 6, seg: R_SC, pad: 20, dmg: 48, stun: 30, bstun: 16, kb: [800, -420], akb: [800, -420], wb: true, stop: 10, h: 'mid', fx: 'bloodHuge', sfx: 'H', big: 2, ls: 0.35 },
    ],
    ev: [[13, 'chainWhip']],
    cancel: ['X'], cw: [47, 58],
  },
  // chute ×2: entra com um chute circular alto
  K2: {
    name: 'Chute Circular do Carrasco', s: 7, a: 4, r: 16,
    anim: [[0, 'kick'], [3, { p: 'kickChamber', spear: 1, sa: -100, turn: 0.2 }, 'o'], [7, { p: 'rRoundhouse', gh: 0.5 }, 'snap'], [11, { p: 'rRoundhouse', gh: 0.2 }], [18, { p: 'rLow', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [2, 440], [7, 200], [10, 0]],
    hits: [{ f: 7, n: 4, seg: RC_LEG, pad: 22, dmg: 42, stun: 22, bstun: 13, kb: [300, 0], stop: 5, h: 'high', fx: 'hit', sfx: 'K' }],
  },
  // chute ×3: joelhada, chute de empurrão, chute girando e coice duplo apoiado na foice cravada
  KC: {
    name: 'Dança do Carrasco', s: 3, a: 34, r: 20, multi: true,
    anim: [
      [0, 'ready'], [2, { p: 'kickChamber', spear: 1, sa: -90 }, 'o'], [4, { p: 'rPushKick', gh: 0.6 }, 'snap'], [7, { p: 'rPushKick', gh: 0.2 }],
      [9, { p: 'rCrouch', sa: -60 }, 'o'], [11, { p: 'rKnee', gh: 0.6 }, 'snap'], [14, { p: 'rKnee', gh: 0.2 }],
      [16, { p: 'kickChamber', spear: 1, sa: -60, turn: 0.5 }, 'i2'], [19, { p: 'rBackKick', turn: 1, gh: 0.6 }, 'snap'], [22, { p: 'rBackKick', turn: 1.1, gh: 0.2 }],
      [27, { p: 'rMule', turn: 1, fF: [-30, -30], fB: [-24, -20], gh: 0 }, 'o'],
      [30, { p: 'rMule', turn: 1, gh: 1 }, 'snap'], [36, { p: 'rMule', turn: 1, gh: 0.4 }], [44, { p: 'rLow', turn: 1.5, sa: 120 }, 'o'], [57, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [2, 420], [5, 120], [7, 300], [11, 120], [13, 40], [16, 160], [21, 0], [28, 0], [30, 160], [34, 0]],
    hits: [
      { f: 4, n: 3, seg: RC_LEG, pad: 22, dmg: 24, stun: 22, bstun: 10, kb: [60, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 11, n: 3, seg: ['hip', 'kF'], pad: 24, dmg: 24, stun: 22, bstun: 10, kb: [80, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 19, n: 3, seg: RC_LEGB, pad: 22, dmg: 26, stun: 24, bstun: 12, kb: [100, 0], stop: 4, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 30, n: 4, seg: RC_LEGS, pad: 24, dmg: 56, stun: 30, bstun: 16, kb: [820, -420], akb: [820, -420], wb: true, stop: 10, h: 'mid', fx: 'bloodBig', sfx: 'K', big: 2 },
    ],
    ev: [[27, 'scytheChop']],
    cancel: ['X'], cw: [34, 44],
  },
  // → chute ×2: corre e acerta uma joelhada voadora
  KF2: {
    name: 'Joelhada em Corrida', s: 7, a: 4, r: 18,
    anim: [[0, 'rPushKick'], [3, { p: 'run', gh: 0.8, ln: 34 }, 'o'], [7, { p: 'rKnee', gh: 0.8, hip: [16, -100] }, 'snap'], [11, { p: 'rKnee', gh: 0.2 }], [18, { p: 'rLow', gh: 0 }, 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [2, 980], [7, 700], [10, 100], [12, 0]],
    hits: [{ f: 7, n: 4, seg: ['hip', 'kF'], pad: 26, dmg: 44, stun: 24, bstun: 13, kb: [300, 0], stop: 5, h: 'mid', fx: 'hit', sfx: 'K', big: 1 }],
  },
  // → chute ×3: chutes andando e uma voadora de dois pés que arremessa longe
  KCF: {
    name: 'Voadora do Carrasco', s: 3, a: 30, r: 16, multi: true, landEnds: true, landLag: 12,
    anim: [
      [0, 'ready'], [2, { p: 'kickChamber', spear: 1, sa: -80 }, 'o'], [4, { p: 'rPushKick', gh: 0.6 }, 'snap'], [7, { p: 'rPushKick', gh: 0.2 }],
      [9, { p: 'kickChamber', spear: 1, sa: -100, turn: 0.2 }, 'o'], [11, { p: 'rRoundhouse', gh: 0.6 }, 'snap'], [14, { p: 'rRoundhouse', gh: 0.2 }],
      [17, { p: 'rCrouch', sa: -60 }, 'o'], [19, { p: 'rKnee', gh: 0.6 }, 'snap'], [22, { p: 'tuck', spear: 1, sa: 170, gh: 0.4 }, 'o'],
      [25, { p: 'rDropkick', gh: 1 }, 'snap'], [31, { p: 'rDropkick', gh: 0.5 }], [40, { ...R_FALL, gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [2, 220], [16, 200], [18, 120], [20, 640], [26, 600], [32, 200], [40, 200]],
    impulse: [[20, -560]],
    hits: [
      { f: 4, n: 3, seg: RC_LEG, pad: 22, dmg: 26, stun: 22, bstun: 10, kb: [100, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 11, n: 3, seg: RC_LEG, pad: 22, dmg: 24, stun: 22, bstun: 10, kb: [100, 0], stop: 4, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 19, n: 3, seg: ['hip', 'kF'], pad: 24, dmg: 24, stun: 24, bstun: 10, kb: [60, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 25, n: 6, seg: RC_LEGS, pad: 24, dmg: 54, stun: 30, bstun: 16, kb: [860, -400], akb: [860, -400], wb: true, stop: 10, h: 'mid', fx: 'bloodBig', sfx: 'K', big: 2 },
    ],
    cancel: ['X'], cw: [29, 40],
  },
  // ↓ chute ×2: rasteira de perna que pega o oponente antes de ele cair
  KD2: {
    name: 'Rasteira do Carrasco', s: 5, a: 4, r: 18,
    anim: [[0, 'rSweepLow'], [2, { p: 'rLow', sa: 120, hip: [-6, -52] }, 'o'], [5, { p: 'rLegSweep', gh: 0.7 }, 'snap'], [9, { p: 'rLegSweep', gh: 0.2 }], [16, { p: 'rLow', sa: 120, gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [2, 380], [7, 120], [9, 0]],
    hits: [{ f: 5, n: 4, seg: RC_LEG, pad: 24, dmg: 40, stun: 26, bstun: 12, kb: [80, -460], akb: [80, -520], stop: 5, h: 'low', fx: 'hit', sfx: 'K' }],
  },
  // ↓ chute ×3: duas rasteiras girando, machado de calcanhar que crava no chão e a foice no quique
  KCD: {
    name: 'Machado do Carrasco', s: 3, a: 26, r: 22, multi: true,
    anim: [
      [0, 'rLegSweep'], [2, { p: 'kickChamber', spear: 1, sa: -90 }, 'o'], [5, { p: 'rCrescent', gh: 0.8 }, 'snap'], [8, { p: 'rCrescent', fF: [30, -170], gh: 0.3 }],
      [10, { p: 'rAxeUp', gh: 0.3 }, 'o'], [13, { p: 'rAxeDown', gh: 1 }, 'snap'], [17, { p: 'rAxeDown', gh: 0.3 }],
      [20, { p: 'rLow', sa: -40 }, 'o'], [22, { p: 'rChopHigh', hip: [-6, -84] }, 'o'], [24, { p: 'rChop', gh: 1 }, 'snap'], [29, { p: 'rChop', gh: 0.3 }], [38, { p: 'rChop', hip: [14, -62], gh: 0 }], [51, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 420], [8, 300], [12, 160], [15, 0], [21, 0], [23, 260], [26, 0]],
    hits: [
      { f: 5, n: 3, seg: RC_LEG, pad: 26, dmg: 34, stun: 28, bstun: 10, kb: [40, -480], akb: [40, -340], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 13, n: 4, seg: RC_LEG, pad: 28, dmg: 56, stun: 30, bstun: 16, kb: [120, -300], akb: [120, 1000], gb: true, stop: 9, h: 'high', fx: 'hit', sfx: 'stomp', big: 2 },
      { f: 24, n: 5, seg: R_SC, pad: 20, dmg: 36, stun: 26, bstun: 12, kb: [540, -320], akb: [540, -320], stop: 7, h: 'mid', fx: 'bloodBig', sfx: 'H', big: 1, ls: 0.25 },
    ],
    ev: [[13, 'heelCrack']],
    cancel: ['X'], cw: [28, 40],
  },
  // ↑ chute ×2: joga a corrente para o alto, é puxado por ela e acerta um chute de bicicleta
  KU2: {
    name: 'Corrente Ascendente', s: 6, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'rKnee'], [2, { p: 'rChainUp', gh: 0.3 }, 'o'], [5, { p: 'rPulled', gh: 0.6 }, 'o'], [6, { p: 'rFlipKick', gh: 0.7 }, 'snap'], [11, { p: 'rFlipKick', gh: 0.2 }], [20, { p: R_CARRY, gh: 0 }, 'o'], [33, R_FALL, 'sine']],
    impulse: [[4, -1250, 100]],
    hits: [{ f: 6, n: 5, seg: RC_LEG, pad: 26, dmg: 42, stun: 28, bstun: 13, kb: [60, -700], akb: [60, -640], stop: 5, h: 'high', fx: 'hit', sfx: 'K', big: 1 }],
    ev: [[2, 'chainRise']],
  },
  // ↑ chute ×3: chutes de bicicleta girando no ar e o pisão que crava o oponente no chão
  KCU: {
    name: 'Queda do Carrasco', s: 3, a: 33, r: 14, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, R_CARRY], [2, { p: 'tuck', spear: 1, sa: -120 }, 'o'], [4, { p: 'rFlipKick', gh: 0.7 }, 'snap'], [7, { p: 'rFlipKick', gh: 0.2 }],
      [9, { p: 'rFlipKick', fF: [-10, -60], fB: [40, -190], gh: 0.7 }, 'snap'], [12, { p: 'tuck', spear: 1, sa: -120, rot: 180 }, 'o'],
      [15, { p: 'airKick', spear: 1, sa: -120, rot: 360, gh: 0.7 }, 'snap'], [18, { p: 'airKick', spear: 1, sa: -120, rot: 360 }],
      [22, { p: 'rAxeUp', rot: 360, gh: 0.3 }, 'o'], [26, { p: 'rStomp', rot: 360, gh: 1 }, 'snap'], [40, { p: 'rStomp', rot: 360, gh: 0.4 }], [47, { ...R_FALL, rot: 360 }, 'sine'],
    ],
    impulse: [[1, -780], [19, -560], [26, 1400]],
    // acompanha o oponente no ar e fica por cima dele para o pisão
    script(M, F, O, f) { if (f < 26) F.vx = clamp((O.x - F.face * 60 - F.x) * 7, -480, 480); },
    hits: [
      { f: 4, n: 3, seg: RC_LEG, pad: 24, dmg: 28, stun: 26, bstun: 10, kb: [30, -420], akb: [30, -260], stop: 4, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 9, n: 3, seg: RC_LEGB, pad: 24, dmg: 24, stun: 26, bstun: 10, kb: [30, -420], akb: [30, -220], stop: 4, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 15, n: 3, seg: RC_LEG, pad: 24, dmg: 26, stun: 26, bstun: 10, kb: [40, -400], akb: [40, -160], stop: 4, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 26, n: 10, seg: RC_LEGS, pad: 28, dmg: 56, stun: 30, bstun: 16, kb: [120, -300], akb: [120, 1150], gb: true, stop: 10, h: 'high', fx: 'bloodBig', sfx: 'stomp', big: 2 },
    ],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'bloodRing', {}); },
    cancel: ['X'], cw: [30, 40],
  },
  // ← chute ×2: chute gancho girando que puxa o oponente pela cabeça
  KB2: {
    name: 'Gancho Giratório', s: 8, a: 5, r: 18,
    anim: [[0, 'ready'], [3, { p: 'kickChamber', spear: 1, sa: -60, turn: 0.4 }, 'i2'], [6, { p: 'rHookKick', turn: 0.85, gh: 0.5 }, 'o'], [8, { p: 'rHookKick', turn: 1.1, gh: 0.9 }],
      [12, { p: 'rHookKick', turn: 1.45, gh: 0.5 }], [16, { p: 'rLow', sa: 120, turn: 2, gh: 0 }, 'o'], [31, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [3, 420], [10, 200], [13, 0]],
    hits: [{ f: 8, n: 5, seg: RC_LEGB, pad: 24, dmg: 40, stun: 26, bstun: 13, kb: [0, 0], pullTo: 70, stop: 5, h: 'high', fx: 'hit', sfx: 'K', big: 1 }],
  },
  // ← chute ×3: chute, vira névoa de sangue, atravessa o oponente e dá o coice duplo do outro lado
  KCB: {
    name: 'Passo da Meia-Noite', s: 3, a: 34, r: 18, multi: true,
    anim: [
      [0, 'ready'], [2, { p: 'kickChamber', spear: 1, sa: -80 }, 'o'], [4, { p: 'rPushKick', gh: 0.6 }, 'snap'], [7, 'rPushKick'],
      [9, { p: 'rMist', vis: 0.15, gh: 1 }, 'o'], [15, { p: 'rMist', vis: 0.15, gh: 1 }], [17, { p: 'rLow', vis: 1, gh: 0.5 }, 'snap'],
      [19, { p: 'kickChamber', spear: 1, sa: -60, turn: 0.5 }, 'i2'], [21, { p: 'rBackKick', turn: 1, gh: 0.7 }, 'snap'], [24, { p: 'rBackKick', turn: 1.1 }],
      [28, { p: 'rMule', turn: 1, fF: [-30, -30], fB: [-24, -20], gh: 0 }, 'o'], [31, { p: 'rMule', turn: 1, gh: 1 }, 'snap'], [36, { p: 'rMule', turn: 1, gh: 0.4 }],
      [44, { p: 'rLow', turn: 1.5, sa: 120 }, 'o'], [55, { p: 'ready', turn: 2 }, 'sine'],
    ],
    inv: [9, 16],
    vel: [[0, 0], [2, 160], [6, 0]],
    script(M, F, O, f) {
      if (f === 13) { crossUp(M, F, O, 80); emit(M, 'mvfx', F, { name: 'bloodStep', o: {}, mv: F.mv }); }
    },
    hits: [
      { f: 4, n: 3, seg: RC_LEG, pad: 22, dmg: 30, stun: 32, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 21, n: 3, seg: RC_LEGB, pad: 22, dmg: 32, stun: 26, bstun: 12, kb: [80, 0], stop: 4, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 31, n: 4, seg: RC_LEGS, pad: 24, dmg: 62, stun: 30, bstun: 16, kb: [840, -420], akb: [840, -420], wb: true, stop: 10, h: 'mid', fx: 'bloodBig', sfx: 'K', big: 2 },
    ],
    ev: [[9, 'bloodMist'], [27, 'scytheChop']],
    cancel: ['X'], cw: [33, 44],
  },
});
