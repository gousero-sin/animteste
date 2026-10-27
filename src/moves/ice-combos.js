// Mestre do Gelo — sequências de leve e de chute por direção (etapa 2 e combo fluido de cada direção).
// → desliza no gelo entre palmas; ↓ serpente rente ao chão e estaca de gelo; ↑ salto da garça atrás do
// oponente; ← vento gelado que puxa e patinação por dentro do oponente; chutes de garça numa perna só.
'use strict';

Object.assign(CHAR_DEFS.ice.poses, {
  // leve
  icSkatePalm: { hip: [24, -64], ln: 20, hd: -4, hF: [-26, 30], hB: [70, -8], fF: [62, 0], fB: [-50, -4] },
  icSnakeB: { hip: [-2, -42], ln: 42, hd: -10, hF: [24, 42], hB: [72, 42], fF: [48, 0], fB: [-52, 0] },
  icLowCoil: { hip: [-8, -48], ln: 30, hd: -6, hF: [18, 30], hB: [-12, 36], fF: [42, 0], fB: [-50, 0] },
  icAirPalmB: { hip: [0, -90], ln: 14, hd: 2, hF: [-28, 14], hB: [72, 4], fF: [24, -40], fB: [-16, -12] },
  icAirGather: { hip: [0, -92], ln: -18, hd: -10, hF: [26, -62], hB: [12, -66], fF: [18, -46], fB: [-12, -26] },
  icVortex: { hip: [-4, -78], ln: 4, hd: 0, hF: [64, -30], hB: [56, -4], fF: [40, 0], fB: [-38, 0] },
  icSkateLow: { hip: [10, -52], ln: 36, hd: -8, hF: [-36, 26], hB: [-56, 16], fF: [46, 0], fB: [-66, -6] },
  icSkateTurn: { hip: [0, -60], ln: 10, hd: 0, hF: [30, 10], hB: [-40, 4], fF: [40, 0], fB: [-50, 0] },
  icBeakStrike: { hip: [0, -84], ln: 16, hd: -6, hF: [72, -10], hB: [-50, -30], fF: [16, -42], fB: [-8, 0] },
  // chute
  icPushKick: { hip: [8, -88], ln: -18, hd: 6, hF: [30, -24], hB: [-46, -20], fF: [90, -58], fB: [-12, 0] },
  icSpinSweep: { hip: [-6, -46], ln: 34, hd: -10, hF: [24, 46], hB: [-28, 50], fF: [-102, -34], fB: [22, 0] },
  icLowRound: { hip: [-4, -54], ln: 22, hd: -6, hF: [30, 28], hB: [-30, 40], fF: [100, -40], fB: [-30, 0] },
  icSpinLow: { hip: [-4, -62], ln: 18, hd: -6, hF: [26, 28], hB: [-30, 34], fF: [24, 0], fB: [-98, -60] },
  icAxeHighG: { hip: [0, -90], ln: -22, hd: -8, hF: [26, -32], hB: [-42, 2], fF: [46, -172], fB: [-10, 0] },
  icAxeDownG: { hip: [6, -80], ln: 24, hd: 10, hF: [36, 16], hB: [-36, 8], fF: [80, -6], fB: [-20, 0] },
  icHookKick: { hip: [0, -86], ln: -28, hd: 8, hF: [22, -8], hB: [-42, 12], fF: [98, -84], fB: [-10, 0] },
  icScissor: { hip: [0, -92], ln: -22, hd: 4, hF: [30, -30], hB: [-42, -8], fF: [84, -36], fB: [-54, -70] },
  icStar: { hip: [0, -92], ln: 8, hd: 4, hF: [-34, -54], hB: [40, -56], fF: [56, -66], fB: [-56, -62] },
  icTornado: { hip: [6, -100], ln: -26, hd: 6, hF: [24, -6], hB: [-44, -20], fF: [104, -76], fB: [-20, -44] },
});

const IC_LEGB = ['kB', 'fB'], IC_HANDS = [['eF', 'hF'], ['eB', 'hB']];

// ← final: patina por dentro do oponente (sem colisão) até passar e vira para ele
function icePassThrough(F, O, f, from, to, flipAt) {
  if (f >= from && f <= to) {
    const behind = (O.x - F.x) * F.face < 0;
    if (behind && Math.abs(O.x - F.x) >= 64) F.vx = 0;
  }
  if (f === flipAt && (O.x - F.x) * F.face < 0) F.face = -F.face;
}

Object.assign(MOVES.ice, {
  // → leve ×2: patina e acerta com a palma de trás
  LF2: {
    name: 'Palma Patinada', s: 6, a: 3, r: 13,
    anim: [[0, 'palm'], [3, { p: 'kfLow', hB: [14, 14], glow: 0.5 }, 'o'], [6, { p: 'icSkatePalm', glow: 0.8, gh: 0.6 }, 'snap'], [9, { gh: 0.2 }], [15, { p: 'icSkatePalm', hip: [16, -70], gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [2, 620], [7, 220], [10, 0]],
    hits: [{ f: 6, n: 3, seg: IC_ARMB, pad: 20, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'ice', sfx: 'L' }],
    ev: [[2, 'iceSkate']],
  },
  // ↓ leve ×2: a serpente ataca com a outra mão, ainda mais rente
  LD2: {
    name: 'Serpente Dupla', s: 6, a: 3, r: 13,
    anim: [[0, 'icSnake'], [3, { p: 'icLowCoil', hB: [6, 34] }, 'o'], [6, { p: 'icSnakeB', glow: 0.7, gh: 0.5 }, 'snap'], [9, { p: 'icSnakeB', gh: 0.1 }], [15, 'icLowCoil', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [7, 0]],
    hits: [{ f: 6, n: 3, seg: IC_ARMB, pad: 18, dmg: 28, stun: 20, bstun: 11, kb: [130, 0], akb: [120, -360], stop: 4, h: 'low', fx: 'ice', sfx: 'L' }],
  },
  // ↑ leve ×2: salto da garça atrás do oponente, palma subindo
  LU2: {
    name: 'Salto da Garça', s: 5, a: 6, r: 18, landEnds: true, landLag: 6,
    anim: [[0, 'palmUp'], [3, { p: 'squat', glow: 0.6, hF: [30, 10] }, 'o'], [5, { p: 'icCraneLeap', hF: [52, -54], glow: 1, gh: 0.6 }, 'snap'], [11, { p: 'icCraneLeap', hF: [40, -70], gh: 0.3 }], [18, { p: 'icGlide', gh: 0 }, 'o'], [29, 'icGlide', 'sine']],
    impulse: [[4, -1050]],
    vel: [[0, 0], [4, 160], [14, 100], [20, 0]],
    script(M, F, O, f) { if (f <= 9) chaseTo(F, O, 70, 760); },
    hits: [{ f: 5, n: 6, seg: IC_ARM, pad: 26, dmg: 30, stun: 26, bstun: 12, kb: [40, -640], akb: [40, -620], stop: 4, h: 'high', fx: 'iceUp', sfx: 'L' }],
    ev: [[4, 'iceRise']],
  },
  // ← leve ×2: gira e solta um vento gelado que traz o oponente de volta
  LB2: {
    name: 'Vórtice Gelado', s: 9, a: 4, r: 16,
    anim: [[0, 'kfCrane'], [3, { p: 'icSpinWind', turn: 0.3, glow: 0.8 }, 'o'], [6, { p: 'icSpinWind', turn: 1, glow: 1 }, 'i2'], [9, { p: 'icVortex', turn: 2, glow: 1, gh: 0.7 }, 'snap'], [13, { p: 'icVortex', turn: 2, gh: 0.2 }], [20, { p: 'kfReady', turn: 2, gh: 0 }, 'o'], [29, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [3, 120], [9, 60], [11, 0]],
    proj: [[9, 'iceVortex']],
    ev: [[8, 'iceGather']],
  },
  // → leve ×3: palmas em sequência deslizando no gelo e explosão das duas palmas que arremessa
  LCF: {
    name: 'Avalanche de Palmas', s: 3, a: 27, r: 20, multi: true,
    anim: [
      [0, 'ready'], [2, 'jabWind', 'o'], [3, { p: 'palm', glow: 0.6, gh: 0.6 }, 'snap'], [6, { p: 'kfWind', hB: [10, 10], hF: [40, -10], gh: 0.2 }, 'o'],
      [8, { p: 'icSkatePalm', gh: 0.6 }, 'snap'], [11, { p: 'jabWind', gh: 0.2 }, 'o'], [13, { p: 'palmLow', glow: 0.8, gh: 0.6 }, 'snap'],
      [17, { p: 'gather', glow: 1, gh: 0 }, 'o'], [22, { p: 'gather', hip: [-14, -66], glow: 1 }], [25, { p: 'palm2', hip: [20, -64], glow: 1, gh: 1 }, 'snap'],
      [31, { p: 'palm2', hip: [18, -64], glow: 0.8, gh: 0.3 }], [50, { p: 'ready', gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [2, 300], [15, 280], [18, 40], [22, 0], [24, 520], [28, 0]],
    hits: [
      { f: 3, n: 2, seg: IC_ARM, pad: 20, dmg: 18, stun: 18, bstun: 10, kb: [70, 0], stop: 3, h: 'high', fx: 'ice', sfx: 'L' },
      { f: 8, n: 2, seg: IC_ARMB, pad: 20, dmg: 18, stun: 18, bstun: 10, kb: [70, 0], stop: 3, h: 'mid', fx: 'ice', sfx: 'L' },
      { f: 13, n: 3, seg: IC_HANDS, pad: 22, dmg: 22, stun: 22, bstun: 10, kb: [60, 0], stop: 4, h: 'mid', fx: 'iceBig', sfx: 'L' },
      { f: 25, n: 4, seg: IC_HANDS, pad: 28, dmg: 52, stun: 34, bstun: 16, kb: [980, -200], akb: [980, -260], wb: true, stop: 10, h: 'mid', fx: 'iceHuge', sfx: 'H', big: 2 },
    ],
    ev: [[2, 'iceSkate'], [17, 'iceGather'], [25, 'frostBurst']],
    cancel: ['X'], cw: [27, 36],
  },
  // ↓ leve ×3: serpente, serpente, rasteira de palma e as palmas no chão erguem estacas de gelo
  LCD: {
    name: 'Raiz de Gelo', s: 4, a: 22, r: 20, multi: true,
    anim: [
      [0, 'icLowCoil'], [2, { p: 'icLowCoil', hF: [10, 30] }, 'o'], [4, { p: 'icSnake', glow: 0.7, gh: 0.6 }, 'snap'], [7, { p: 'icLowCoil', gh: 0.1 }, 'o'],
      [9, { p: 'icSnakeB', glow: 0.8, gh: 0.6 }, 'snap'], [12, { p: 'icLowCoil', gh: 0 }, 'o'], [14, { p: 'palmLow', hip: [8, -50], glow: 0.9, gh: 0.5 }, 'snap'],
      [18, { p: 'palmUp', hB: [20, -60], glow: 1, gh: 0 }, 'o'], [23, { p: 'slamGround', glow: 1, gh: 0.6 }, 'snap'], [30, 'slamGround'], [46, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 200], [15, 160], [17, 0]],
    hits: [
      { f: 4, n: 2, seg: IC_ARM, pad: 18, dmg: 20, stun: 20, bstun: 10, kb: [60, 0], akb: [60, -320], stop: 3, h: 'low', fx: 'ice', sfx: 'L' },
      { f: 9, n: 2, seg: IC_ARMB, pad: 18, dmg: 20, stun: 20, bstun: 10, kb: [60, 0], akb: [60, -320], stop: 3, h: 'low', fx: 'ice', sfx: 'L' },
      { f: 14, n: 3, seg: IC_HANDS, pad: 22, dmg: 26, stun: 30, bstun: 12, kb: [70, 0], akb: [70, -300], stop: 4, h: 'low', fx: 'iceBig', sfx: 'L' },
    ],
    proj: [[23, 'iceRoot']],
    ev: [[18, 'iceGather'], [23, 'groundSlamIce']],
    cancel: ['X'], cw: [24, 34],
  },
  // ↑ leve ×3: no ar, palma, palma e as duas palmas cravam o oponente no chão; cai junto e o gelo explode
  LCU: {
    name: 'Voo da Garça', s: 3, a: 24, r: 16, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, { p: 'icGlide', glow: 0.6 }], [2, { p: 'squat', glow: 0.8 }, 'o'], [3, { p: 'icCraneLeap', hF: [62, -28], glow: 1, gh: 0.7 }, 'snap'],
      [7, { p: 'airWind', glow: 0.8, gh: 0.2 }, 'o'], [9, { p: 'airPalm', glow: 1, gh: 0.6 }, 'snap'], [12, { p: 'airWind', hB: [-10, 10], gh: 0.2 }, 'o'],
      [14, { p: 'icAirPalmB', glow: 1, gh: 0.6 }, 'snap'], [18, { p: 'icAirGather', glow: 1, gh: 0 }, 'o'], [22, { p: 'icAirGather', rot: -10, glow: 1 }],
      [25, { p: 'icMeteor', glow: 1, gh: 1 }, 'snap'], [33, { p: 'icMeteor', gh: 0.6 }], [43, 'icGlide', 'sine'],
    ],
    impulse: [[2, -640], [12, -330], [19, -180], [26, 1500]],
    vel: [[0, 0], [2, 140], [24, 100], [26, 160], [30, 60]],
    hits: [
      { f: 3, n: 3, seg: IC_ARM, pad: 26, dmg: 20, stun: 24, bstun: 10, kb: [40, -720], akb: [40, -640], stop: 3, h: 'high', fx: 'iceUp', sfx: 'L' },
      { f: 9, n: 3, seg: IC_ARM, pad: 24, dmg: 20, stun: 24, bstun: 10, kb: [60, -420], akb: [60, -360], stop: 3, h: 'high', fx: 'ice', sfx: 'L' },
      { f: 14, n: 3, seg: IC_ARMB, pad: 24, dmg: 22, stun: 26, bstun: 10, kb: [60, -420], akb: [50, -320], stop: 4, h: 'high', fx: 'ice', sfx: 'L' },
      { f: 25, n: 6, seg: IC_HANDS, pad: 30, dmg: 46, stun: 32, bstun: 16, kb: [140, -300], akb: [140, 1250], gb: true, stop: 10, h: 'high', fx: 'iceHuge', sfx: 'H', big: 2 },
    ],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'iceBurst', { dx: 30, r: 120, dmg: 20 }); },
    ev: [[2, 'iceRise'], [18, 'iceGather'], [25, 'frostBurst']],
    cancel: ['X'], cw: [26, 34],
  },
  // ← leve ×3: palma, patina por dentro do oponente, palmas pelas costas e a dupla que o manda embora
  LCB: {
    name: 'Passo Fantasma', s: 3, a: 31, r: 20, multi: true,
    anim: [
      [0, 'ready'], [2, 'jabWind', 'o'], [3, { p: 'palm', glow: 0.6, gh: 0.6 }, 'snap'], [6, { p: 'icSkateLow', gh: 0.9, vis: 0.85 }, 'o'],
      [11, { p: 'icSkateLow', gh: 0.9, vis: 0.85 }], [14, { p: 'icSkateTurn', gh: 0.4, vis: 1 }, 'o'], [17, { p: 'palmB', glow: 0.8, gh: 0.6 }, 'snap'],
      [20, { p: 'kfWind', gh: 0.1 }, 'o'], [22, { p: 'palm', hF: [70, -16], glow: 0.9, gh: 0.6 }, 'snap'], [25, { p: 'gather', glow: 1, gh: 0 }, 'o'],
      [29, { p: 'gather', hip: [-14, -66], glow: 1 }], [31, { p: 'palm2', hip: [20, -64], glow: 1, gh: 1 }, 'snap'], [36, { p: 'palm2', hip: [18, -64], gh: 0.3 }],
      [54, { p: 'ready', gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [2, 120], [5, 0], [6, 1250], [12, 1100], [14, 0], [29, 0], [31, 360], [34, 0]],
    noPush: [5, 14],
    inv: [6, 12],
    script(M, F, O, f) { icePassThrough(F, O, f, 6, 14, 14); },
    hits: [
      { f: 3, n: 2, seg: IC_ARM, pad: 20, dmg: 22, stun: 26, bstun: 10, kb: [40, 0], stop: 3, h: 'high', fx: 'ice', sfx: 'L' },
      { f: 17, n: 3, seg: IC_ARMB, pad: 22, dmg: 24, stun: 22, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'ice', sfx: 'L' },
      { f: 22, n: 3, seg: IC_ARM, pad: 22, dmg: 24, stun: 22, bstun: 10, kb: [50, 0], stop: 4, h: 'mid', fx: 'ice', sfx: 'L' },
      { f: 31, n: 4, seg: IC_HANDS, pad: 28, dmg: 52, stun: 34, bstun: 16, kb: [880, -280], akb: [880, -300], wb: true, stop: 10, h: 'mid', fx: 'iceHuge', sfx: 'H', big: 2 },
    ],
    ev: [[5, 'iceSkate'], [11, 'iceSkate'], [25, 'iceGather'], [31, 'frostBurst']],
    cancel: ['X'], cw: [33, 42],
  },
  // chute ×2: passo e chute frontal da garça empurrando
  K2: {
    name: 'Coice da Garça', s: 7, a: 4, r: 15,
    anim: [[0, 'sideKick'], [3, { p: 'kfCrane', fF: [24, -50] }, 'o'], [7, { p: 'icPushKick', gh: 0.6 }, 'snap'], [11, { p: 'icPushKick', gh: 0.1 }], [17, { p: 'kfCrane', fF: [30, -40] }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 520], [8, 140], [10, 0]],
    hits: [{ f: 7, n: 4, seg: IC_LEG, pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [300, 0], stop: 5, h: 'mid', fx: 'ice', sfx: 'K' }],
  },
  // → chute ×2: segundo chute voador (a outra perna) ainda no ar
  KF2: {
    name: 'Chute Voador Duplo', s: 6, a: 6, r: 16, landEnds: true, landLag: 8,
    anim: [[0, 'icFlyKick'], [3, { p: 'tuck', hip: [0, -96] }, 'o'], [6, { p: 'icTornado', gh: 0.7 }, 'snap'], [12, { p: 'icTornado', gh: 0.2 }], [20, { p: 'jumpFall', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    impulse: [[3, -420]],
    vel: [[0, 300], [3, 720], [12, 420], [18, 0]],
    hits: [{ f: 6, n: 6, seg: IC_LEG, pad: 24, dmg: 40, stun: 24, bstun: 14, kb: [480, 0], akb: [480, -240], stop: 5, h: 'mid', fx: 'ice', sfx: 'K', big: 1 }],
  },
  // ↓ chute ×2: varredura girando com a outra perna, pega o oponente antes de cair
  KD2: {
    name: 'Rasteira Giratória', s: 5, a: 5, r: 18,
    anim: [[0, 'sweepLow'], [2, { p: 'crouch', turn: 0.5 }, 'o'], [5, { p: 'icSpinSweep', turn: 1, gh: 0.7 }, 'snap'], [9, { p: 'icSpinSweep', turn: 1.04, gh: 0.3 }], [16, { p: 'crouch', turn: 2, gh: 0 }, 'o'], [28, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [2, 300], [8, 160], [10, 0]],
    hits: [{ f: 5, n: 5, seg: ['kF', 'fF'], pad: 24, dmg: 38, stun: 24, bstun: 13, kb: [140, -320], akb: [140, -380], stop: 5, h: 'low', fx: 'hit', sfx: 'K' }],
  },
  // ↑ chute ×2: voa atrás do oponente e acerta com a garça no alto
  KU2: {
    name: 'Garça Voadora', s: 5, a: 8, r: 18, landEnds: true, landLag: 6,
    anim: [[0, 'craneKick'], [3, { p: 'squat', glow: 0.8 }, 'o'], [5, { p: 'icCraneLeap', glow: 1, gh: 0.6 }, 'snap'], [8, { p: 'craneKick', fF: [62, -120], glow: 1, gh: 0.6 }, 'o'], [13, { p: 'craneKick', fF: [50, -150], rot: -16, gh: 0.2 }], [20, { p: 'icGlide', gh: 0 }, 'o'], [31, 'icGlide', 'sine']],
    impulse: [[4, -1300]],
    vel: [[0, 0], [4, 120], [16, 80], [22, 0]],
    hits: [{ f: 5, n: 8, seg: [IC_LEG, ['hip', 'kF']], pad: 28, dmg: 40, stun: 28, bstun: 13, kb: [40, -760], akb: [40, -640], stop: 5, h: 'mid', fx: 'iceUp', sfx: 'K' }],
    ev: [[4, 'iceRise']],
  },
  // ← chute ×2: patina girando e engancha com o calcanhar, puxando o oponente
  KB2: {
    name: 'Gancho da Garça', s: 8, a: 5, r: 18,
    anim: [[0, 'icBackKick'], [3, { p: 'icSkate', turn: 0.3, gh: 0.8 }, 'o'], [6, { p: 'kickChamber', turn: 1, gh: 0.6 }, 'i2'], [8, { p: 'icHookKick', turn: 1.6, gh: 0.8 }, 'snap'], [13, { p: 'icHookKick', turn: 2, gh: 0.2 }], [20, { p: 'kfReady', turn: 2, gh: 0 }, 'o'], [31, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [2, 900], [7, 700], [10, 0]],
    script(M, F, O, f) { if (f >= 2 && f <= 8) chaseTo(F, O, 96, 1100); },
    hits: [{ f: 8, n: 5, seg: IC_LEG, pad: 24, dmg: 40, stun: 26, bstun: 14, kb: [-160, 0], akb: [-200, -300], stop: 6, h: 'high', fx: 'ice', sfx: 'K' }],
    ev: [[2, 'iceSkate']],
  },
  // chute ×3: tornado da garça — chutes girando numa perna e o tornado com cacos de gelo
  KC: {
    name: 'Tornado da Garça', s: 4, a: 26, r: 20, multi: true,
    anim: [
      [0, 'ready'], [2, { p: 'kfCrane', fF: [24, -54] }, 'o'], [4, { p: 'craneKick', fF: [70, -110], glow: 0.6, gh: 0.6 }, 'snap'],
      [7, { p: 'kfCrane', turn: 0.5, gh: 0.2 }, 'o'], [10, { p: 'icBackKick', turn: 1, gh: 0.7 }, 'snap'], [13, { p: 'icBackKick', turn: 1.3, gh: 0.2 }],
      [15, { p: 'tuck', turn: 2, rot: 0 }, 'o'], [18, { p: 'icTornado', turn: 2, rot: 180, glow: 0.8, gh: 0.8 }, 'i2'], [21, { p: 'icTornado', turn: 2, rot: 360, gh: 1 }],
      [26, { p: 'icTornado', turn: 2, rot: 360, glow: 1, gh: 1 }], [30, { p: 'icTornado', turn: 2, rot: 360, gh: 0.4 }], [38, { p: 'jumpFall', turn: 2, rot: 360, gh: 0 }, 'o'], [50, { p: 'ready', turn: 2, rot: 360 }, 'sine'],
    ],
    vel: [[0, 0], [2, 200], [14, 160], [16, 260], [27, 200], [30, 0]],
    impulse: [[15, -760]],
    hits: [
      { f: 4, n: 3, seg: IC_LEG, pad: 22, dmg: 26, stun: 22, bstun: 12, kb: [80, 0], stop: 4, h: 'high', fx: 'ice', sfx: 'K' },
      { f: 10, n: 3, seg: IC_LEGB, pad: 22, dmg: 28, stun: 24, bstun: 12, kb: [80, 0], akb: [80, -300], stop: 4, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 19, n: 3, seg: IC_LEG, pad: 26, dmg: 24, stun: 26, bstun: 12, kb: [60, -440], akb: [60, -400], stop: 4, h: 'high', fx: 'ice', sfx: 'K' },
      { f: 26, n: 4, seg: [IC_LEG, IC_LEGB], pad: 30, dmg: 54, stun: 32, bstun: 16, kb: [760, -520], akb: [760, -520], stop: 10, h: 'high', fx: 'iceHuge', sfx: 'H', big: 2 },
    ],
    ev: [[15, 'iceRise'], [26, 'frostBurst']],
    cancel: ['X'], cw: [28, 38],
  },
  // → chute ×3: voadora tripla avançando e chute lateral voador que arremessa contra a parede
  KCF: {
    name: 'Avalanche da Garça', s: 4, a: 26, r: 16, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'jumpFall'], [2, { p: 'tuck', hip: [0, -94] }, 'o'], [4, { p: 'icFlyKick', gh: 0.7 }, 'snap'], [8, { p: 'tuck', gh: 0.2 }, 'o'],
      [10, { p: 'icTornado', gh: 0.7 }, 'snap'], [14, { p: 'icScissor', gh: 0.3 }, 'o'], [16, { p: 'icFlyKick', fF: [96, -40], gh: 0.7 }, 'snap'],
      [20, { p: 'tuck', glow: 1, gh: 0 }, 'o'], [25, { p: 'sideKick', hip: [0, -96], fF: [100, -46], glow: 1, gh: 1 }, 'snap'], [32, { p: 'sideKick', hip: [0, -96], fF: [96, -50], gh: 0.4 }], [42, 'jumpFall', 'sine'],
    ],
    impulse: [[2, -520], [9, -300], [15, -260], [21, -220]],
    vel: [[0, 260], [2, 560], [22, 480], [25, 760], [30, 200], [34, 0]],
    // persegue o oponente durante a rajada (fica sempre a um chute de distância)
    script(M, F, O, f) { if (f <= 23) chaseTo(F, O, 84, 900); },
    hits: [
      { f: 4, n: 3, seg: IC_LEG, pad: 24, dmg: 26, stun: 22, bstun: 12, kb: [120, 0], akb: [120, -260], stop: 4, h: 'mid', fx: 'ice', sfx: 'K' },
      { f: 10, n: 3, seg: IC_LEG, pad: 24, dmg: 26, stun: 22, bstun: 12, kb: [120, 0], akb: [120, -240], stop: 4, h: 'mid', fx: 'ice', sfx: 'K' },
      { f: 16, n: 3, seg: IC_LEG, pad: 24, dmg: 28, stun: 24, bstun: 12, kb: [120, 0], akb: [120, -240], stop: 4, h: 'mid', fx: 'ice', sfx: 'K' },
      { f: 25, n: 5, seg: IC_LEG, pad: 30, dmg: 56, stun: 34, bstun: 16, kb: [1050, -200], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'iceHuge', sfx: 'H', big: 2 },
    ],
    ev: [[25, 'frostBurst']],
    cancel: ['X'], cw: [27, 36],
  },
  // ↓ chute ×3: chute baixo, rasteira girando, a garça levanta o oponente e o machado o crava no gelo
  KCD: {
    name: 'Machado de Gelo', s: 4, a: 24, r: 20, multi: true,
    anim: [
      [0, 'crouch'], [2, { p: 'crouch', hip: [-6, -50] }, 'o'], [4, { p: 'icLowRound', gh: 0.7 }, 'snap'], [7, { p: 'crouch', turn: 0.5, gh: 0.1 }, 'o'],
      [10, { p: 'icSpinLow', turn: 1, gh: 0.7 }, 'snap'], [13, { p: 'icSpinLow', turn: 1.04, gh: 0.2 }], [15, { p: 'crouch', turn: 2, gh: 0 }, 'o'],
      [17, { p: 'craneKick', turn: 2, fF: [66, -112], glow: 0.8, gh: 0.7 }, 'snap'], [20, { p: 'icAxeHighG', turn: 2, glow: 1, gh: 0.2 }, 'o'],
      [23, { p: 'icAxeDownG', turn: 2, glow: 1, gh: 1 }, 'i2'], [31, { p: 'icAxeDownG', turn: 2, gh: 0.3 }], [48, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [2, 260], [16, 200], [19, 80], [24, 120], [26, 0]],
    hits: [
      { f: 4, n: 3, seg: IC_LEG, pad: 24, dmg: 26, stun: 24, bstun: 12, kb: [70, 0], akb: [70, -360], stop: 4, h: 'low', fx: 'hit', sfx: 'K' },
      { f: 10, n: 3, seg: IC_LEGB, pad: 24, dmg: 28, stun: 26, bstun: 12, kb: [70, 0], akb: [60, -380], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 17, n: 3, seg: IC_LEG, pad: 24, dmg: 24, stun: 28, bstun: 12, kb: [40, -380], akb: [40, -300], stop: 4, h: 'mid', fx: 'iceUp', sfx: 'K' },
      { f: 20, n: 4, seg: IC_LEG, pad: 30, dmg: 48, stun: 30, bstun: 16, kb: [160, -200], akb: [160, 1100], gb: true, stop: 10, h: 'high', fx: 'iceHuge', sfx: 'H', big: 2 },
    ],
    proj: [[26, 'iceRoot', { soft: true }]],
    ev: [[18, 'iceGather'], [23, 'groundSlamIce']],
    cancel: ['X'], cw: [27, 35],
  },
  // ↑ chute ×3: no ar, joelhada, tesoura, mortal e o chute machado que crava o oponente no chão
  KCU: {
    name: 'Céu da Garça', s: 4, a: 26, r: 16, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'icGlide'], [2, { p: 'tuck', glow: 0.6 }, 'o'], [4, { p: 'icKnee', glow: 0.8, gh: 0.6 }, 'snap'], [8, { p: 'tuck', gh: 0.1 }, 'o'],
      [10, { p: 'icScissor', gh: 0.7 }, 'snap'], [14, { p: 'tuck', rot: 120, gh: 0.3 }, 'i2'], [18, { p: 'icTornado', rot: 330, gh: 0.8 }, 'o'], [20, { p: 'axeHigh', rot: 360, glow: 1, gh: 0 }, 'o'],
      [26, { p: 'axeDown', rot: 360, glow: 1, gh: 1 }, 'snap'], [34, { p: 'axeDown', rot: 360, gh: 0.5 }], [46, { p: 'icGlide', rot: 360 }, 'sine'],
    ],
    impulse: [[2, -760], [9, -420], [15, -380], [27, 1450]],
    vel: [[0, 60], [2, 120], [24, 80], [27, 140], [32, 40]],
    hits: [
      { f: 4, n: 3, seg: ['hip', 'kF'], pad: 26, dmg: 26, stun: 24, bstun: 12, kb: [40, -620], akb: [40, -460], stop: 4, h: 'mid', fx: 'ice', sfx: 'K' },
      { f: 10, n: 3, seg: [IC_LEG, IC_LEGB], pad: 24, dmg: 26, stun: 24, bstun: 12, kb: [40, -420], akb: [40, -380], stop: 4, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 18, n: 3, seg: IC_LEG, pad: 26, dmg: 26, stun: 26, bstun: 12, kb: [40, -400], akb: [40, -340], stop: 4, h: 'high', fx: 'ice', sfx: 'K' },
      { f: 26, n: 6, seg: IC_LEG, pad: 30, dmg: 50, stun: 32, bstun: 16, kb: [140, -300], akb: [140, 1250], gb: true, stop: 10, h: 'high', fx: 'iceHuge', sfx: 'H', big: 2 },
    ],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'iceBurst', { dx: 40, r: 120, dmg: 20 }); },
    ev: [[2, 'iceRise'], [26, 'frostBurst']],
    cancel: ['X'], cw: [27, 35],
  },
  // ← chute ×3: estrela por cima do oponente, coice para trás ao pousar de costas, vira e o tornado o manda embora
  KCB: {
    name: 'Estrela da Garça', s: 4, a: 34, r: 16, multi: true,
    anim: [
      [0, 'ready'], [2, { p: 'kfCrane', fF: [24, -54] }, 'o'], [4, { p: 'craneKick', fF: [72, -104], gh: 0.6 }, 'snap'], [7, { p: 'squat', gh: 0 }, 'o'],
      [10, { p: 'icStar', rot: 70, gh: 0.8 }, 'o'], [15, { p: 'icStar', rot: 200, gh: 0.9 }], [20, { p: 'icStar', rot: 320, gh: 0.7 }], [22, { p: 'tuck', rot: 360, gh: 0.2 }, 'o'],
      [25, { p: 'icBackKick', rot: 360, gh: 0.7 }, 'snap'], [28, { p: 'icBackKick', rot: 360, gh: 0.2 }],
      [31, { p: 'kfCrane', rot: 360, glow: 1, gh: 0 }, 'o'], [34, { p: 'icTornado', hip: [6, -92], rot: 360, glow: 1, gh: 1 }, 'snap'], [39, { p: 'icTornado', rot: 360, gh: 0.3 }],
      [54, { p: 'ready', rot: 360, gh: 0 }, 'sine'],
    ],
    impulse: [[8, -720]],
    vel: [[0, 0], [2, 160], [6, 0], [8, 860], [20, 700], [22, 0], [32, 0], [34, 300], [37, 0]],
    noPush: [7, 22],
    inv: [8, 20],
    // passa por cima; o coice sai de costas e só depois ele vira para o oponente
    script(M, F, O, f) { icePassThrough(F, O, f, 8, 22, 28); },
    hits: [
      { f: 4, n: 3, seg: IC_LEG, pad: 22, dmg: 28, stun: 36, bstun: 12, kb: [40, 0], akb: [40, -260], stop: 4, h: 'high', fx: 'ice', sfx: 'K' },
      { f: 25, n: 3, seg: IC_LEGB, pad: 26, dmg: 34, stun: 26, bstun: 12, kb: [60, 0], akb: [60, -260], stop: 5, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 34, n: 4, seg: [IC_LEG, IC_LEGB], pad: 30, dmg: 64, stun: 34, bstun: 16, kb: [900, -380], akb: [900, -380], wb: true, stop: 10, h: 'high', fx: 'iceHuge', sfx: 'H', big: 2 },
    ],
    ev: [[8, 'iceRise'], [34, 'frostBurst']],
    cancel: ['X'], cw: [37, 45],
  },
});

// vento gelado em redemoinho na frente: puxa o oponente para perto
PROJ.iceVortex = {
  life: 8, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 30, stun: 28, bstun: 12, kb: [0, 0], akb: [0, -260], pullTo: 74, stop: 4, h: 'mid', fx: 'ice', sfx: 'iceHit', g: 12 },
  init(M, P, F) { P.x = F.x + F.face * 140; P.y = F.y - 96; },
  box(P) { return [P.x - 120, P.y - 76, 240, 140]; },
  active(P) { return P.t >= 1 && P.t <= 4; },
};
// estacas de gelo que brotam do chão sob o oponente e quicam ele
PROJ.iceRoot = {
  life: 18, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 46, stun: 30, bstun: 14, kb: [120, -560], akb: [120, -560], gb: true, stop: 6, h: 'low', fx: 'iceBig', sfx: 'iceHit', chip: 5, g: 16, big: 1 },
  init(M, P, F, O, o) {
    P.x = clamp(O.x, F.x - 260, F.x + 260); P.y = 0; P.r = 70;
    // depois do machado: só levanta um pouco, sem novo quique
    if (o.soft) P.hitOverride = Object.assign({}, projHit(P), { dmg: 24, kb: [120, -420], akb: [120, -420], gb: false });
  },
  box(P) { return [P.x - P.r, -130, P.r * 2, 130]; },
  active(P) { return P.t >= 1 && P.t <= 5; },
};

