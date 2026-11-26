// Ninja da Sombra — golpes por direção, combo fluido e locomoção de ninja: pulo em mortal rápido,
// pulos extras com fumaça, dash que some na sombra, dois dashes no ar piscando e corrida com os
// braços para trás. No combo fluido ele teleporta para as costas do oponente e volta.
'use strict';

Object.assign(CHAR_DEFS.ninja.poses, njPoses({
  // ---- locomoção ----
  // agachado do impulso: dobra tudo, a mão de trás quase no chão
  nCrouchJ: { hip: [-4, -48], ln: 34, hd: -14, hF: [26, 14], hB: [6, 40], fF: [38, 0], fB: [-40, -4], swa: 130 },
  // mortal grupado: joelhos no peito, a kunai deitada no antebraço
  nFlipT: { hip: [0, -86], ln: 34, hd: 16, hF: [26, 24], hB: [12, 30], fF: [18, -50], fB: [0, -42], swa: 150 },
  // no ar: o joelho da frente alto, a kunai em guarda, a perna de trás estendida
  nAirReady: { hip: [0, -88], ln: 14, hd: -6, hF: [34, -10], hB: [-20, -4], fF: [26, -42], fB: [-16, -16], swa: 110 },
  // caindo: abre um pouco para pousar, a mão de trás para fora equilibrando
  nFall: { hip: [0, -90], ln: 8, hd: 2, hF: [32, -2], hB: [-30, -14], fF: [22, -20], fB: [-16, -4], swa: 120 },
  // pouso em três apoios: a mão de trás toca o chão na frente, a kunai fica para trás
  nLandLow: { hip: [-4, -38], ln: 40, hd: -16, hF: [-24, 20], hB: [26, 46], fF: [36, 0], fB: [-40, -4], swa: 175 },
  // dash: rente ao chão, os dois braços para trás
  nVanish: { hip: [12, -54], ln: 50, hd: -30, hF: [-44, 24], hB: [-58, 8], fF: [48, 0], fB: [-62, -8], swa: 176 },
  nBackHop: { hip: [-10, -80], ln: -24, hd: 10, hF: [34, -20], hB: [-30, -30], fF: [30, -24], fB: [-30, -34], swa: 100 },
  nSkid: { hip: [-16, -50], ln: -6, hd: 4, hF: [36, -10], hB: [-30, 24], fF: [54, 0], fB: [-30, -4], swa: 110 },
  nBlink: { hip: [0, -88], ln: 52, hd: -30, hF: [-40, 26], hB: [-56, 10], fF: [-10, -28], fB: [-46, -14], swa: 176 },
  nBlinkB: { hip: [0, -88], ln: -22, hd: 8, hF: [38, -14], hB: [16, 4], fF: [32, -24], fB: [-8, -42], swa: 110 },
  nWall: { hip: [-14, -76], ln: 4, hd: 8, hF: [30, -6], hB: [-40, -40], fF: [14, -34], fB: [-30, -10], swa: 110 },
  nWallKick: { hip: [8, -88], ln: 34, hd: -16, hF: [-36, 16], hB: [-48, 0], fF: [16, -46], fB: [-44, -10], swa: 176 },
  // ---- golpes por direção ----
  // → investida rápida: largada baixa e o corte invertido passando rente
  nDartW: { hip: [-14, -58], ln: 10, hd: 2, hF: [-16, -12], hB: [28, -14], fF: [40, 0], fB: [-50, -3], swa: 170 },
  nDart: { hip: [26, -52], ln: 46, hd: -22, hF: [64, 8], hB: [-52, -10], fF: [74, 0], fB: [-64, -6], swa: 40 },
  // ↑ corte lunar: a kunai gira para a frente e sobe em arco; a perna de trás sai do chão
  nRiseW: { hip: [-8, -50], ln: 30, hd: -16, hF: [-10, 30], hB: [20, -10], fF: [44, 0], fB: [-46, -4], swa: 150 },
  nRiseSlash: { hip: [8, -82], ln: -6, hd: -26, hF: [40, -54], hB: [-34, 22], fF: [40, 0], fB: [-36, -26], swa: -74 },
  // ↓ corte rasante: quase sentado, a mão de trás no chão e a lâmina rente ao pé do oponente
  nLowSlashW: { hip: [-16, -40], ln: 50, hd: -10, hF: [-20, 30], hB: [20, 36], fF: [40, 0], fB: [-48, -4], swa: 170 },
  nLowSlash: { hip: [10, -34], ln: 50, hd: -20, hF: [64, 30], hB: [-10, 44], fF: [58, 0], fB: [-56, -4], swa: 12 },
  // ← mortal para trás soltando a kunai de cabeça para baixo
  nFlipThrow: { hip: [0, -84], ln: -50, hd: -10, hF: [50, -30], hB: [-30, 20], fF: [20, -50], fB: [-10, -30], swa: 120 },
  // ↓ pesado: as duas mãos erguem a kunai invertida e cravam no chão
  nSealHigh: { hip: [-6, -70], ln: -6, hd: -10, hF: [10, -60], hB: [4, -56], fF: [40, 0], fB: [-44, -3], swa: 100 },
  nGroundStab: { hip: [4, -34], ln: 56, hd: 6, hF: [50, 58], hB: [40, 58], fF: [44, 0], fB: [-50, -4], swa: 92 },
  // ← pesado: enrola o braço no corpo e abre girando, braços em cruz
  nSpinW: { hip: [-10, -60], ln: 10, hd: 0, hF: [-20, -6], hB: [30, -12], fF: [44, 0], fB: [-48, -3], swa: 170 },
  nSpinSlash: { hip: [12, -62], ln: 14, hd: -6, hF: [63, -8], hB: [-56, -10], fF: [56, 0], fB: [-48, -3], swa: 4 },
  nSpinEnd: { hip: [10, -56], ln: 24, hd: 6, hF: [50, 16], hB: [-40, -14], fF: [56, 0], fB: [-50, -3], swa: 90 },
  // chutes por direção
  nFlyKick: { hip: [10, -100], ln: -30, hd: 10, hF: [10, -30], hB: [-44, -16], fF: [94, -62], fB: [-28, -48], swa: 120 },
  nCrescent: { hip: [-2, -84], ln: -34, hd: -14, hF: [20, -8], hB: [-40, -10], fF: [54, -150], fB: [-12, -2], swa: 130 },
  nBackKick: { hip: [6, -82], ln: 32, hd: 12, hF: [14, 24], hB: [-14, 30], fF: [22, 0], fB: [-96, -62], swa: 140 },
  // aéreos
  nAirDownSlash: { hip: [0, -90], ln: 40, hd: 16, hF: [52, 40], hB: [-30, -26], fF: [30, -34], fB: [-24, -50], swa: 74 },
  nPlungeW: { hip: [0, -92], ln: -10, hd: -4, hF: [10, -56], hB: [2, -52], fF: [18, -46], fB: [-10, -30], swa: 96 },
  nPlunge: { hip: [0, -96], ln: 14, hd: 20, hF: [18, 58], hB: [10, 56], fF: [22, -50], fB: [-6, -44], swa: 90 },
  nStomp: { hip: [0, -92], ln: -8, hd: 10, hF: [30, -44], hB: [-34, -36], fF: [8, -2], fB: [-14, -14], swa: 110 },
  nFanThrow: { hip: [0, -88], ln: 40, hd: 18, hF: [-16, 14], hB: [48, 40], fF: [24, -40], fB: [-12, -20], swa: 150 },
  // gancho curto do combo fluido: o punho sobe colado ao rosto do oponente, a lâmina corre atrás
  nHookCut: { hip: [22, -62], ln: 20, hd: -14, hF: [58, -28], hB: [-30, 0], fF: [60, 0], fB: [-48, -6], swa: 70 },
}));

const NJ_AIR = 'nAirReady';

Object.assign(CHAR_DEFS.ninja.anims, {
  prejump: { k: [[0, 'ready'], [2, 'nCrouchJ', 'o']], blend: 1 },
  // mortal para a frente logo no impulso
  jump: { k: [[0, 'nCrouchJ'], [3, { p: 'nFlipT', rot: 30 }, 'o'], [12, { p: 'nFlipT', rot: 330 }, 'o2'], [18, { p: NJ_AIR, rot: 360 }, 'sine']], blend: 1 },
  jumpB: { k: [[0, 'nCrouchJ'], [3, { p: 'nFlipT', rot: -30 }, 'o'], [12, { p: 'nFlipT', rot: -330 }, 'o2'], [18, { p: NJ_AIR, rot: -360 }, 'sine']], blend: 1 },
  fall: { k: [[0, NJ_AIR], [12, 'nFall', 'sine']], blend: 5 },
  jump2: { k: [[0, { p: 'nFlipT', rot: 0, gh: 0.6 }], [4, { p: 'nFlipT', rot: 120 }, 'i2'], [12, { p: 'nFlipT', rot: 330 }, 'o2'], [18, { p: NJ_AIR, rot: 360, gh: 0 }, 'sine']], blend: 1 },
  jump2b: { k: [[0, { p: 'nFlipT', rot: 0, gh: 0.6 }], [4, { p: 'nFlipT', rot: -120 }, 'i2'], [12, { p: 'nFlipT', rot: -330 }, 'o2'], [18, { p: NJ_AIR, rot: -360, gh: 0 }, 'sine']], blend: 1 },
  // pousa em três apoios e sobe de volta à mola
  land: { k: [[0, { p: 'nLandLow', sq: 0.9 }], [3, { p: 'nLandLow', sq: 0.98 }, 'o'], [9, 'ready', 'sine']], blend: 1 },
  // some na sombra no meio do dash (o dash já é invulnerável nesse trecho)
  dash: { k: [[0, 'ready'], [2, { p: 'nVanish', gh: 1, vis: 0.15 }, 'o'], [10, { p: 'nVanish', gh: 1, vis: 0.15 }], [12, { p: 'nVanish', vis: 1, gh: 0.6 }, 'snap'], [14, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
  // recuo: salto curto para trás, a kunai à frente
  backdash: { k: [[0, 'ready'], [3, { p: 'nBackHop', gh: 0.9 }, 'o'], [12, { p: 'nBackHop', gh: 0.5 }], [16, { p: 'nLandLow', gh: 0 }, 'o'], [19, 'ready', 'sine']], blend: 2 },
  brake: { k: [[0, 'nSkid'], [7, { p: 'nSkid', hip: [-14, -52] }], [12, 'ready', 'sine']], blend: 3 },
  airdash: { k: [[0, { p: 'nBlink', vis: 1, gh: 1 }], [2, { p: 'nBlink', vis: 0.1, gh: 1 }, 'o'], [9, { p: 'nBlink', vis: 0.1 }], [10, { p: 'nBlink', vis: 1, gh: 0.6 }, 'snap'], [13, { p: NJ_AIR, gh: 0 }, 'sine']], blend: 1 },
  airdashB: { k: [[0, { p: 'nBlinkB', vis: 1, gh: 1 }], [2, { p: 'nBlinkB', vis: 0.1 }, 'o'], [9, { vis: 0.1 }], [10, { vis: 1, gh: 0.6 }, 'snap'], [13, { p: NJ_AIR, gh: 0 }, 'sine']], blend: 1 },
  wallSlide: { k: [[0, { p: 'nWall', sq: 0.94 }], [4, { p: 'nWall', sq: 1 }, 'o'], [30, { p: 'nWall', hd: 10, hip: [-14, -72] }, 'sine']], blend: 2 },
  wallJump: { k: [[0, 'nWall'], [2, { p: 'nWallKick' }, 'snap'], [6, { p: 'nFlipT', rot: -120 }, 'o'], [13, { p: 'nFlipT', rot: -330 }], [18, { p: NJ_AIR, rot: -360 }, 'sine']], blend: 1 },
});

// quica nas pontas dos pés, girando a adaga de leve
CHAR_DEFS.ninja.look.idleFn = (out, t) => {
  const b = Math.abs(Math.sin(t * 4.2));
  out[PX['hip.1']] -= b * 3;
  out[PX['fF.1']] -= b * 1.5;
  out[PX['fB.1']] -= b * 1.5;
  out[PX.swa] += Math.sin(t * 3) * 12;
};
CHAR_DEFS.ninja.look.gait = {
  walk: { D: 104, lift: 9, bob: 1.4, fn: (out) => { out[PX['hip.1']] += 6; out[PX.ln] += 6; } },
  run: { D: 300, lift: 30, bob: 4 },
};

const NJ_LEG = ['kF', 'fF'];

Object.assign(MOVES.ninja, {
  LF: {
    name: 'Investida Rápida', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [3, { p: 'nDartW', gh: 0.6 }, 'o'], [5, { p: 'nDart', gh: 0.8 }, 'snap'], [8, { p: 'nDart', gh: 0.3 }], [13, { p: 'nSlash1F', gh: 0 }, 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 680], [7, 180], [9, 0]],
    hits: [{ f: 5, n: 3, seg: [['sh', 'eF', 'hF', 'swTip']], pad: 16, dmg: 32, stun: 17, bstun: 10, kb: [200, 0], stop: 3, h: 'mid', fx: 'shadow', sfx: 'slash' }],
  },
  LU: {
    name: 'Corte Lunar', s: 4, a: 4, r: 13,
    anim: [[0, 'ready'], [2, 'nRiseW', 'o'], [4, { p: 'nRiseCut', gh: 0.6 }, 'snap'], [6, { p: 'nRiseSlash', gh: 0.5 }, 'o'], [8, 'nRiseSlash'], [13, { p: 'nRiseSlash', hip: [4, -80], gh: 0 }, 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [2, 240], [6, 0]],
    hits: [{ f: 4, n: 4, seg: [['sh', 'eF', 'hF', 'swTip']], pad: 18, dmg: 30, stun: 20, bstun: 10, kb: [60, -540], akb: [60, -620], stop: 3, h: 'high', fx: 'shadow', sfx: 'slash' }],
  },
  LD: {
    name: 'Corte Rasante', s: 5, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'nLowSlashW', 'o'], [5, { p: 'nLowSlash', gh: 0.5 }, 'snap'], [8, 'nLowSlash'], [13, 'nCrouchJ', 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [6, 0]],
    hits: [{ f: 5, n: 3, seg: NJ_BLADE, pad: 15, dmg: 28, stun: 17, bstun: 10, kb: [160, 0], stop: 3, h: 'low', fx: 'shadow', sfx: 'slash' }],
  },
  // mortal para trás jogando uma kunai
  LB: {
    name: 'Kunai Recuante', s: 7, a: 2, r: 16, landEnds: true, landLag: 4,
    anim: [[0, 'ready'], [3, 'nCrouchJ', 'o'], [7, { p: 'nFlipThrow', rot: -70 }, 'snap'], [13, { p: 'nFlipT', rot: -250 }, 'o'], [19, { p: NJ_AIR, rot: -360 }], [25, { p: 'ready', rot: -360 }, 'sine']],
    impulse: [[5, -560, -420]],
    proj: [[7, 'kunai', { a: 12 }]],
  },
  HD: {
    name: 'Espinhos de Sombra', s: 13, a: 3, r: 20,
    anim: [[0, 'ready'], [6, 'nSealHigh', 'o'], [10, { p: 'nSealHigh', hip: [-6, -74], ln: -10 }], [13, { p: 'nGroundStab', gh: 0.5 }, 'snap'], [17, { p: 'nGroundStab', gh: 0 }], [24, 'nGroundStab'], [36, 'ready', 'sine']],
    hits: [{ f: 13, n: 3, seg: NJ_BLADE, pad: 20, dmg: 44, stun: 20, bstun: 12, kb: [160, 0], stop: 5, h: 'low', fx: 'shadow', sfx: 'slash' }],
    proj: [[14, 'shadowSpikes']],
  },
  HB: {
    name: 'Volta Sombria', s: 11, a: 6, r: 17,
    anim: [[0, 'ready'], [4, { p: 'nSpinW', turn: 0.2 }, 'o'], [8, { p: 'nSpinSlash', turn: 0.75, gh: 0.6 }, 'i2'], [11, { p: 'nSpinSlash', turn: 1.3, gh: 1 }], [15, { p: 'nSpinSlash', turn: 1.85, gh: 0.8 }], [18, { p: 'nSpinEnd', turn: 2, gh: 0.2 }, 'o'], [34, { p: 'ready', turn: 2, gh: 0 }, 'sine']],
    vel: [[0, 0], [6, 260], [16, 100], [18, 0]],
    hits: [{ f: 11, n: 6, seg: NJ_BLADE, pad: 20, dmg: 62, stun: 24, bstun: 14, kb: [620, -240], wb: true, stop: 7, h: 'mid', fx: 'shadowBig', sfx: 'slash', big: 1 }],
  },
  KF: {
    name: 'Chute Voador', s: 7, a: 6, r: 16, landEnds: true, landLag: 6,
    anim: [[0, 'ready'], [4, 'nKickW', 'o'], [7, { p: 'nFlyKick', gh: 0.7 }, 'snap'], [13, { p: 'nFlyKick', gh: 0.3 }], [21, { p: 'nFall', gh: 0 }, 'o'], [29, 'ready', 'sine']],
    impulse: [[6, -420, 760]],
    hits: [{ f: 7, n: 6, seg: NJ_LEG, pad: 20, dmg: 50, stun: 21, bstun: 13, kb: [560, -400], stop: 5, h: 'mid', fx: 'hit', sfx: 'K', big: 1 }],
  },
  KU: {
    name: 'Chute Lua Crescente', s: 6, a: 5, r: 18,
    anim: [[0, 'ready'], [3, 'nCrouchJ', 'o'], [6, { p: 'nCrescent', fF: [74, -100], gh: 0.6 }, 'snap'], [11, { p: 'nCrescent', fF: [14, -160], gh: 0.3 }], [19, { p: 'nKickF', gh: 0 }, 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [7, 0]],
    hits: [{ f: 6, n: 5, seg: NJ_LEG, pad: 22, dmg: 46, stun: 30, bstun: 13, kb: [70, -1100], akb: [70, -1040], stop: 5, h: 'mid', fx: 'shadow', sfx: 'K', big: 1 }],
    jc: true, cw: [6, 22],
  },
  KB: {
    name: 'Chute Reverso', s: 7, a: 5, r: 16,
    anim: [[0, 'ready'], [4, { p: 'nKickW', turn: 0.5 }, 'i2'], [7, { p: 'nBackKick', turn: 1, gh: 0.6 }, 'snap'], [12, { p: 'nBackKick', turn: 1.15, gh: 0.2 }], [18, { p: 'ready', turn: 2, gh: 0 }, 'o'], [28, { p: 'ready', turn: 2 }]],
    hits: [{ f: 7, n: 5, seg: ['kB', 'fB'], pad: 20, dmg: 52, stun: 22, bstun: 13, kb: [540, -420], stop: 5, h: 'high', fx: 'hit', sfx: 'K', big: 1 }],
  },
  JLD: {
    name: 'Corte Descendente', s: 4, a: 4, r: 10, air: true, landLag: 4,
    anim: [[0, NJ_AIR], [2, 'nAirSlashW', 'o'], [4, { p: 'nAirDownSlash', gh: 0.5 }, 'snap'], [8, 'nAirDownSlash'], [18, NJ_AIR, 'sine']],
    hits: [{ f: 4, n: 4, seg: NJ_BLADE, pad: 16, dmg: 30, stun: 17, kb: [140, -100], akb: [150, 300], stop: 3, h: 'high', fx: 'shadow', sfx: 'slash' }],
  },
  JHD: {
    name: 'Adaga Cadente', s: 8, a: 14, r: 10, air: true, landEnds: true, landLag: 10,
    anim: [[0, NJ_AIR], [5, 'nPlungeW', 'o'], [8, { p: 'nPlunge', gh: 0.8 }, 'snap'], [22, { p: 'nPlunge', gh: 0.5 }], [32, NJ_AIR, 'sine']],
    impulse: [[8, 1700, 80]],
    hits: [{ f: 8, n: 14, seg: NJ_BLADE, pad: 18, dmg: 56, stun: 24, bstun: 14, kb: [160, -300], akb: [100, 1100], gb: true, stop: 6, h: 'high', fx: 'shadowBig', sfx: 'slash', big: 1 }],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'shadowBurst', {}); },
  },
  // pisão: cai reto e quica alto na cabeça do oponente
  JKD: {
    name: 'Pisão de Sombra', s: 5, a: 14, r: 10, air: true, landEnds: true, landLag: 6,
    anim: [[0, NJ_AIR], [3, 'nTuck', 'o'], [5, { p: 'nStomp', gh: 0.6 }, 'snap'], [19, { p: 'nStomp', gh: 0.3 }], [29, NJ_AIR, 'sine']],
    impulse: [[5, 1350, 160]],
    hitBounce: [60, 1050],
    hits: [{ f: 5, n: 14, seg: [NJ_LEG, ['kB', 'fB']], pad: 22, dmg: 40, stun: 22, bstun: 12, kb: [160, -100], akb: [120, 500], stop: 5, h: 'high', fx: 'shadow', sfx: 'K' }],
  },
  // leque de kunais para baixo
  JSD: {
    name: 'Leque de Kunais', s: 6, a: 2, r: 16, air: true, special: true, landLag: 6,
    anim: [[0, NJ_AIR], [3, 'nAirThrowW', 'o'], [6, { p: 'nFanThrow', gh: 0.4 }, 'snap'], [10, 'nFanThrow'], [24, NJ_AIR, 'sine']],
    impulse: [[6, -320, -120]],
    proj: [[6, 'kunai', { a: 30 }], [6, 'kunai', { a: 50 }], [7, 'kunai', { a: 70 }]],
  },
  // combo fluido: cortes rápidos, teleporte para as costas, cortes por trás, volta e chute final com clones
  LC: {
    name: 'Dança das Sombras', s: 2, a: 44, r: 16, multi: true,
    anim: [
      [0, 'ready'], [1, 'nSlash1W', 'o'], [3, { p: 'nSlash1', gh: 0.6 }, 'snap'], [5, { p: 'nSlash2W', gh: 0.2 }, 'o'], [7, { p: 'nSlash2', gh: 0.6 }, 'snap'],
      [10, { p: 'nSealLow', gh: 0, vis: 1 }, 'o'], [12, { p: 'nSealLow', vis: 0 }], [15, { p: 'nAppearW', vis: 0 }], [16, { p: 'nAppearW', vis: 1, gh: 1 }, 'snap'],
      [18, { p: 'nAppearCut', gh: 0.6 }, 'snap'], [21, { p: 'nSlash2W', gh: 0.2 }, 'o'], [23, { p: 'nHookCut', gh: 0.6 }, 'snap'],
      [26, { p: 'nSeal', gh: 0, vis: 1 }, 'o'], [28, { p: 'nSeal', vis: 0 }], [31, { p: 'nKickW', vis: 0 }], [32, { p: 'nKickW', vis: 1, gh: 1 }, 'snap'],
      [34, { p: 'nRoundhouse', gh: 0.8 }, 'snap'], [38, { p: 'nRoundhouse', gh: 0.3 }], [41, { p: 'nLungeW', gh: 0 }, 'o'], [44, { p: 'nLunge', swa: 356, gh: 1 }, 'snap'], [48, { p: 'nLunge', gh: 0.4 }],
      [54, { p: 'nZanshin', gh: 0 }, 'o'], [62, { p: 'ready', gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [2, 160], [9, 60], [12, 0], [40, 0], [43, 500], [47, 0]],
    inv: [11, 16],
    script(M, F, O, f) {
      if (f !== 14 && f !== 30) return;
      const lim = ARENA.half - ARENA.wallPad;
      const x0 = F.x;
      F.x = clamp(O.x + (O.x - F.x > 0 ? 1 : -1) * 78, -lim, lim);
      F.face = sgn(O.x - F.x) || -F.face;
      emit(M, 'teleport', F, { x0, x1: F.x });
    },
    hits: [
      { f: 3, n: 2, seg: NJ_BLADE, pad: 16, dmg: 16, stun: 18, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'shadow', sfx: 'slash' },
      { f: 7, n: 2, seg: NJ_BLADE, pad: 16, dmg: 16, stun: 22, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'shadow', sfx: 'slash' },
      { f: 18, n: 2, seg: NJ_BLADE, pad: 16, dmg: 18, stun: 18, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'shadow', sfx: 'slash' },
      { f: 23, n: 2, seg: NJ_BLADE, pad: 16, dmg: 18, stun: 22, bstun: 10, kb: [40, 0], stop: 3, h: 'high', fx: 'shadow', sfx: 'slash' },
      { f: 34, n: 3, seg: NJ_LEG, pad: 20, dmg: 24, stun: 24, bstun: 12, kb: [50, 0], stop: 4, h: 'high', fx: 'shadowBig', sfx: 'K' },
      { f: 44, n: 4, seg: NJ_BLADE, pad: 22, dmg: 44, stun: 34, bstun: 16, kb: [640, -560], akb: [640, -560], wb: true, stop: 10, h: 'mid', fx: 'shadowHuge', sfx: 'slash', big: 2 },
    ],
    proj: [[44, 'shadowClone']],
    cancel: ['X'], cw: [46, 54],
  },
});

// espinhos de sombra que saem do chão em fila
PROJ.shadowSpikes = {
  life: 22, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 40, stun: 22, bstun: 12, kb: [180, -600], stop: 5, h: 'low', fx: 'shadowBig', sfx: 'slash', chip: 4, g: 14 },
  init(M, P, F) { P.x0 = F.x + F.face * 70; P.x = P.x0; P.y = 0; P.vx = F.face * 900; },
  box(P) { return [P.x - 40, -110, 80, 110]; },
  active(P) { return P.t >= 2; },
};
// estouro de sombra ao cravar a adaga no chão
PROJ.shadowBurst = {
  life: 10, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 26, stun: 18, bstun: 10, kb: [300, -420], stop: 4, h: 'low', fx: 'shadow', sfx: 'poof', chip: 3 },
  init(M, P, F) { P.x = F.x; P.y = 0; },
  box(P) { const r = 60 + P.t * 10; return [P.x - r, -80, r * 2, 80]; },
};

AI_PLUS.ninja = {
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'], antiAir: ['HU', 'LU', 'KU', 'SU'], mid: ['SN', 'SB', 'SF', 'LB'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'L2', 'LC'], ['L1', 'L2', 'L3', 'H'], ['K', 'KU', 'J', 'JL', 'JK'], ['LD', 'KB'], ['HB'], ['L1', 'L2', 'L3', 'HU', 'J', 'JL', 'JK', 'JH']],
};
