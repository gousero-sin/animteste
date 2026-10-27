// Ceifador de Sangue — golpes por direção, combo fluido e locomoção sombria: pulo em roda com a
// foice desenhando um círculo, pulo duplo puxado pela corrente, dash em névoa de sangue, dash
// aéreo pela corrente, lâmina cravada na parede e a foice arranhando o chão ao andar.
'use strict';

Object.assign(CHAR_DEFS.reaper.poses, {
  // locomoção
  rCrouch: { hip: [-6, -54], ln: 34, hd: 10, hF: [-10, 30], hB: [-30, 30], fF: [40, 0], fB: [-42, 0], spear: 1, sa: 150, sg: 40, sb: -1 },
  rWheel: { hip: [0, -90], ln: 30, hd: 14, hF: [56, 4], hB: [-30, 20], fF: [20, -40], fB: [-14, -30], spear: 1, sa: 0, sg: 34, sb: -1 },
  rCarry: { hip: [0, -90], ln: 6, hd: 4, hF: [16, 14], hB: [-30, 20], fF: [22, -30], fB: [-14, -14], spear: 1, sa: -120, sg: 40, sb: -1 },
  rChainUp: { hip: [0, -88], ln: -10, hd: -20, hF: [12, -74], hB: [-30, 20], fF: [16, -10], fB: [-10, 0], spear: 0 },
  rPulled: { hip: [0, -92], ln: -4, hd: -10, hF: [6, -64], hB: [-34, 10], fF: [24, -46], fB: [-8, -30], spear: 0 },
  rLand: { hip: [-4, -54], ln: 30, hd: 12, hF: [44, 26], hB: [-30, 30], fF: [40, 0], fB: [-42, 0], spear: 1, sa: 70, sg: 40, sb: -1 },
  rMist: { hip: [10, -64], ln: 40, hd: -10, hF: [-20, 30], hB: [-40, 24], fF: [44, 0], fB: [-56, -6], spear: 1, sa: 165, sg: 40, sb: -1 },
  rAirChain: { hip: [0, -88], ln: 40, hd: -14, hF: [70, -6], hB: [-40, 20], fF: [-10, -30], fB: [-40, -20], spear: 0 },
  rAirBack: { hip: [0, -88], ln: -22, hd: 8, hF: [30, -20], hB: [-30, 10], fF: [30, -20], fB: [-6, -40], spear: 1, sa: -150, sg: 40, sb: -1 },
  rWall: { hip: [-12, -84], ln: -8, hd: 10, hF: [-30, -24], hB: [26, 6], fF: [10, -34], fB: [-28, -10], spear: 1, sa: 172, sg: 50, sb: -1 },
  rWallPush: { hip: [10, -88], ln: 30, hd: -10, hF: [-20, 20], hB: [-46, 8], fF: [14, -46], fB: [-44, -10], spear: 1, sa: 210, sg: 40, sb: -1 },
  // golpes
  rLunge: { hip: [24, -64], ln: 28, hd: -6, hF: [70, 4], hB: [-30, 26], fF: [64, 0], fB: [-50, 0], spear: 1, sa: 6, sg: 40, sb: -1 },
  rHookBack: { hip: [-16, -78], ln: -10, hd: 6, hF: [30, 10], hB: [-30, 30], fF: [26, -4], fB: [-40, 0], spear: 1, sa: 150, sg: 70, sb: -1 },
  rExecute: { hip: [20, -54], ln: 46, hd: 10, hF: [56, 30], hB: [-26, 34], fF: [60, 0], fB: [-50, 0], spear: 1, sa: 78, sg: 40, sb: -1 },
  rSpinWide: { hip: [0, -78], ln: 4, hd: 0, hF: [60, -6], hB: [-44, 4], fF: [32, 0], fB: [-32, 0], spear: 1, sa: 0, sg: 30, sb: -1 },
  rPushKick: { hip: [-12, -86], ln: -24, hd: 6, hF: [10, 10], hB: [-40, 16], fF: [98, -52], fB: [-14, 0], spear: 1, sa: -80, sg: 40, sb: -1 },
  rKnee: { hip: [10, -98], ln: -6, hd: -8, hF: [30, -20], hB: [-30, 16], fF: [46, -52], fB: [-12, -6], spear: 1, sa: -110, sg: 40, sb: -1 },
  rBackKick: { hip: [6, -88], ln: 24, hd: 8, hF: [10, 20], hB: [-16, 26], fF: [22, 0], fB: [-100, -70], spear: 1, sa: -60, sg: 40, sb: -1 },
  rAirDown: { hip: [0, -88], ln: 28, hd: 14, hF: [50, 30], hB: [-26, 6], fF: [18, -40], fB: [-14, -24], spear: 1, sa: 64, sg: 40, sb: -1 },
  rStake: { hip: [0, -96], ln: 8, hd: 18, hF: [24, 48], hB: [-20, 20], fF: [-8, -50], fB: [-28, -40], spear: 1, sa: 90, sg: 40, sb: -1 },
  rStomp: { hip: [0, -88], ln: -26, hd: 8, hF: [10, -40], hB: [-40, -20], fF: [44, 44], fB: [-16, -36], spear: 1, sa: -120, sg: 40, sb: -1 },
  rWhip: { hip: [16, -70], ln: 22, hd: -6, hF: [76, -14], hB: [-30, 24], fF: [58, 0], fB: [-46, 0], spear: 0 },
});

const R_CARRY = 'rCarry';
const R_FALL = { p: 'jumpFall', hF: [24, 24], sa: -80 };

Object.assign(CHAR_DEFS.reaper.anims, {
  prejump: { k: [[0, 'ready'], [4, 'rCrouch', 'o']], blend: 2 },
  // pulo em roda: o corpo dá uma cambalhota e a foice esticada desenha um círculo
  jump: { k: [[0, 'rCrouch'], [3, { p: 'rWheel', rot: 0, gh: 0.5 }, 'o'], [14, { p: 'rWheel', rot: 360, gh: 0.3 }, 'o2'], [22, { p: R_CARRY, rot: 360, gh: 0 }, 'sine']], blend: 1, trail: 1 },
  jumpB: { k: [[0, 'rCrouch'], [3, { p: 'rWheel', rot: 0, gh: 0.5, ln: -10 }, 'o'], [14, { p: 'rWheel', rot: -360, gh: 0.3 }, 'o2'], [22, { p: R_CARRY, rot: -360, gh: 0 }, 'sine']], blend: 1 },
  fall: { k: [[0, R_CARRY], [12, R_FALL, 'sine']], blend: 5 },
  // pulo duplo: lança a corrente para o alto e é puxado por ela
  jump2: { k: [[0, { p: 'rChainUp' }], [4, { p: 'rChainUp', hip: [0, -84] }, 'o'], [9, { p: 'rPulled' }, 'o'], [18, { p: R_CARRY, spear: 1 }, 'sine']], blend: 1 },
  jump2b: { k: [[0, { p: 'rChainUp', ln: -18 }], [4, { p: 'rChainUp', hip: [0, -84] }, 'o'], [9, { p: 'rPulled', ln: -12 }, 'o'], [18, { p: R_CARRY, spear: 1 }, 'sine']], blend: 1 },
  land: { k: [[0, { p: 'rLand', sq: 0.86 }], [4, { p: 'rLand', sq: 0.98 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
  // dash em névoa: o corpo some pela metade e deixa um rastro vermelho
  dash: { k: [[0, 'ready'], [3, { p: 'rMist', gh: 1, vis: 0.45 }, 'o'], [10, { p: 'rMist', gh: 1, vis: 0.4 }], [16, { p: 'ready', gh: 0, vis: 1 }, 'sine']], blend: 2 },
  airdash: { k: [[0, { p: 'rAirChain', gh: 0.8 }], [3, { p: 'rAirChain', ln: 46 }, 'o'], [11, { p: 'rAirChain', gh: 0.5 }], [16, { p: R_CARRY, spear: 1, gh: 0 }, 'sine']], blend: 1 },
  airdashB: { k: [[0, { p: 'rAirBack', gh: 0.9, vis: 0.5 }], [3, { p: 'rAirBack', ln: -30 }, 'o'], [11, { gh: 0.5, vis: 0.6 }], [16, { p: R_CARRY, gh: 0, vis: 1 }, 'sine']], blend: 1 },
  wallSlide: { k: [[0, { p: 'rWall', sq: 0.94 }], [4, { p: 'rWall', sq: 1 }, 'o'], [30, { p: 'rWall', hd: 14, hip: [-12, -80] }, 'sine']], blend: 2 },
  wallJump: { k: [[0, 'rWall'], [3, { p: 'rWallPush' }, 'snap'], [8, { p: 'rWheel', rot: 150 }, 'o'], [15, { p: 'rWheel', rot: 300 }], [21, { p: R_CARRY, rot: 360 }, 'sine']], blend: 1 },
});

// respiração pesada e sinistra: o corpo balança curvado e a foice ondula
CHAR_DEFS.reaper.look.idleFn = (out, t) => {
  out[PX['hip.0']] += Math.sin(t * 1.1) * 2;
  out[PX.ln] += Math.sin(t * 1.1) * 2.4 + 3;
  out[PX.hd] += Math.sin(t * 1.1 - 0.8) * 3;
  out[PX.sa] += Math.sin(t * 1.1 + 0.5) * 6;
};
// anda arrastando a foice: a lâmina vem atrás, raspando no chão
CHAR_DEFS.reaper.look.gait = {
  walk: { D: 100, lift: 10, bob: 1.5, fn: (out, ph) => { out[PX.sa] = 148 + Math.sin(TAU * ph) * 4; out[PX['hF.0']] = -6; out[PX['hF.1']] = 34; out[PX.ln] += 6; } },
  run: { D: 250, lift: 34, bob: 5, fn: (out, ph) => { out[PX.sa] += Math.sin(TAU * ph) * 5; } },
};

const R_SC = ['eF', 'hF', 'tip', 'blade'], R_ALL = ['butt', 'tip', 'blade'];

Object.assign(MOVES.reaper, {
  LF: {
    name: 'Corte Avançado', s: 7, a: 3, r: 14,
    anim: [[0, 'ready'], [4, 'rWindBack', 'o'], [7, { p: 'rLunge', gh: 0.6 }, 'snap'], [10, { p: 'rLunge', gh: 0.2 }], [16, { p: 'rLunge', hip: [16, -68], gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [4, 540], [8, 160], [11, 0]],
    hits: [{ f: 7, n: 3, seg: R_SC, pad: 16, dmg: 40, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'slash', sfx: 'slash', ls: 0.15 }],
  },
  LU: {
    name: 'Lâmina Alta', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [3, 'rLow', 'o'], [5, { p: 'rUpperMid', sa: -46, gh: 0.5 }, 'snap'], [7, { p: 'rUpper', sa: -96, gh: 0.3 }], [9, { p: 'rUpper', gh: 0 }], [16, { p: 'rUpper', hip: [6, -78] }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 140], [6, 0]],
    hits: [{ f: 5, n: 4, seg: R_SC, pad: 18, dmg: 38, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'slash', sfx: 'slash', ls: 0.12 }],
  },
  LD: {
    name: 'Ceifa Baixa', s: 6, a: 3, r: 14,
    anim: [[0, 'ready'], [3, { p: 'rLow', sa: 60 }, 'o'], [6, 'rSweepLow', 'snap'], [9, 'rSweepLow'], [16, 'rLow', 'o'], [23, 'ready', 'sine']],
    hits: [{ f: 6, n: 3, seg: R_SC, pad: 14, dmg: 34, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'slash', sfx: 'slash', ls: 0.12 }],
  },
  LB: {
    name: 'Gancho Recuante', s: 6, a: 5, r: 15,
    anim: [[0, 'ready'], [3, { p: 'rWindBack', hip: [-2, -74] }, 'o'], [6, { p: 'rHookFwd', gh: 0.5 }, 'snap'], [9, { p: 'rYank', gh: 0.3 }, 'o'], [12, 'rYank'], [18, { p: 'rYank', hip: [-14, -74], gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [5, 0], [7, -380], [12, -160], [15, 0]],
    hits: [{ f: 6, n: 5, seg: R_SC, pad: 18, dmg: 36, stun: 22, bstun: 12, kb: [0, 0], pull: 300, stop: 4, h: 'mid', fx: 'blood', sfx: 'chainHit', ls: 0.15 }],
  },
  HD: {
    name: 'Execução', s: 16, a: 4, r: 22,
    anim: [[0, 'ready'], [8, 'rChopHigh', 'o'], [12, { p: 'rChopHigh', hip: [-10, -90], sa: -150 }], [16, { p: 'rExecute', gh: 0.7 }, 'snap'], [20, { p: 'rExecute', gh: 0.2 }], [30, { p: 'rExecute', hip: [16, -58], gh: 0 }], [42, 'ready', 'sine']],
    vel: [[0, 0], [14, 0], [16, 260], [19, 0]],
    hits: [{ f: 16, n: 4, seg: R_SC, pad: 20, dmg: 92, stun: 26, bstun: 18, kb: [240, -300], gb: true, stop: 8, h: 'high', fx: 'bloodHuge', sfx: 'H', big: 1, ls: 0.2, g: 40 }],
    ev: [[16, 'scytheChop']],
  },
  HB: {
    name: 'Meia-Lua', s: 13, a: 6, r: 20,
    anim: [[0, 'ready'], [6, { p: 'rWindBack', turn: 0 }, 'o'], [10, { p: 'rSpinWide', turn: 0.6, sa: 90 }, 'i2'], [13, { p: 'rSpinWide', turn: 1.1, sa: 200, gh: 0.7 }], [17, { p: 'rSpinWide', turn: 1.75, sa: 340, gh: 0.7 }], [21, { p: 'rSlash', turn: 2, sa: 368, gh: 0 }, 'o'], [39, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [8, 180], [18, 80], [22, 0]],
    hits: [{ f: 13, n: 6, seg: R_ALL, pad: 18, dmg: 80, stun: 26, bstun: 16, kb: [680, -240], wb: true, stop: 8, h: 'mid', fx: 'bloodBig', sfx: 'H', big: 1, ls: 0.2 }],
  },
  KF: {
    name: 'Chute do Carrasco', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [5, { p: 'kickChamber', spear: 1, sa: -80, hF: [10, 10] }, 'o'], [9, { p: 'rPushKick', gh: 0.4 }, 'snap'], [14, 'rPushKick'], [21, { p: 'rLow' }, 'o'], [32, 'ready', 'sine']],
    vel: [[0, 0], [5, 0], [8, 480], [13, 0]],
    hits: [{ f: 9, n: 5, seg: ['kF', 'fF'], pad: 22, dmg: 60, stun: 22, bstun: 14, kb: [600, 0], stop: 6, h: 'mid', fx: 'hit', sfx: 'K', big: 1 }],
  },
  KU: {
    name: 'Joelhada Ascendente', s: 8, a: 5, r: 22, landEnds: true, landLag: 6,
    anim: [[0, 'ready'], [4, 'rCrouch', 'o'], [8, { p: 'rKnee', gh: 0.4 }, 'snap'], [13, { p: 'rKnee', hip: [10, -102] }], [22, R_FALL, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [4, 220], [9, 0]],
    impulse: [[8, -520, 90]],
    hits: [{ f: 8, n: 5, seg: ['hip', 'kF'], pad: 26, dmg: 56, stun: 30, bstun: 14, kb: [70, -1100], akb: [70, -1050], stop: 6, h: 'mid', fx: 'blood', sfx: 'K', big: 1 }],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Coice Giratório', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'kickChamber', spear: 1, sa: -60, turn: 0.5 }, 'i2'], [9, { p: 'rBackKick', turn: 1, gh: 0.5 }, 'snap'], [14, { p: 'rBackKick', turn: 1.15, gh: 0.2 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }]],
    hits: [{ f: 9, n: 5, seg: ['kB', 'fB'], pad: 22, dmg: 62, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'hit', sfx: 'K', big: 1 }],
  },
  JLD: {
    name: 'Gancho Descendente', s: 6, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, R_CARRY], [3, 'rAirWind', 'o'], [6, { p: 'rAirDown', gh: 0.4 }, 'snap'], [10, 'rAirDown'], [22, R_FALL, 'sine']],
    hits: [{ f: 6, n: 4, seg: R_SC, pad: 16, dmg: 40, stun: 18, kb: [150, -100], akb: [160, 300], stop: 4, h: 'high', fx: 'slash', sfx: 'slash', ls: 0.12 }],
  },
  JHD: {
    name: 'Empalar', s: 10, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, R_CARRY], [7, { p: 'rAirWind', sa: -170 }, 'o'], [10, { p: 'rStake', gh: 0.8 }, 'snap'], [24, { p: 'rStake', gh: 0.5 }], [36, R_FALL, 'sine']],
    impulse: [[10, 1600, 100]],
    hits: [{ f: 10, n: 14, seg: R_SC, pad: 18, dmg: 72, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 7, h: 'high', fx: 'bloodBig', sfx: 'H', big: 1, ls: 0.2 }],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'bloodRing', {}); },
  },
  JKD: {
    name: 'Pisão do Carrasco', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, R_CARRY], [4, { p: 'tuck', spear: 1, sa: -120 }, 'o'], [6, { p: 'rStomp', gh: 0.6 }, 'snap'], [22, { p: 'rStomp', gh: 0.3 }], [32, R_FALL, 'sine']],
    impulse: [[6, 1200, 700]],
    hitBounce: [220, 780],
    hits: [{ f: 6, n: 16, seg: ['kF', 'fF'], pad: 22, dmg: 50, stun: 22, bstun: 14, kb: [300, -160], akb: [240, 620], stop: 5, h: 'high', fx: 'hit', sfx: 'K' }],
  },
  // some numa névoa de sangue para trás e reaparece com um corte ascendente
  SB: {
    name: 'Passo de Sangue', s: 14, a: 4, r: 18, special: true,
    anim: [[0, 'ready'], [3, { p: 'rMist', vis: 0.15, gh: 1 }, 'o'], [11, { p: 'rLow', vis: 0.15, gh: 1 }], [13, { p: 'rLow', vis: 1, gh: 0.4 }, 'snap'], [14, { p: 'rUpperMid', gh: 0.6 }, 'snap'], [18, { p: 'rUpper', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [2, -1300], [10, -500], [12, 0], [14, 260], [17, 0]],
    inv: [2, 12],
    hits: [{ f: 14, n: 4, seg: R_SC, pad: 22, dmg: 50, stun: 26, bstun: 14, kb: [300, -700], stop: 6, h: 'mid', fx: 'bloodBig', sfx: 'H', big: 1, ls: 0.3 }],
    ev: [[2, 'bloodMist'], [13, 'bloodMist']],
  },
  // roda da morte: gira no ar como uma serra e desce cortando
  JSD: {
    name: 'Roda da Morte', s: 6, a: 22, r: 12, air: true, special: true, multi: true, landEnds: true, landLag: 12,
    anim: [[0, R_CARRY], [4, { p: 'rWheel', rot: 0, gh: 0.6 }, 'o'], [10, { rot: 360, gh: 1 }, 'l'], [16, { rot: 720 }, 'l'], [22, { rot: 1080 }, 'l'], [28, { rot: 1440, gh: 0.6 }, 'l'], [40, { p: R_CARRY, rot: 1440, gh: 0 }, 'sine']],
    impulse: [[6, 1050, 460]],
    hits: [6, 11, 16, 21].map((f, i) => ({ f, n: 4, seg: R_ALL, pad: 18, dmg: i === 3 ? 30 : 18, stun: 20, bstun: 10, kb: [90, -120], akb: [90, 240], stop: i === 3 ? 6 : 3, h: 'high', fx: i === 3 ? 'bloodBig' : 'slash', sfx: 'slash', ls: 0.2, chip: 3 })),
    ev: [[6, 'reapWind']],
  },
  // combo fluido: cortes de ida e volta, dois giros, chicote da corrente e a ceifada que lança
  LC: {
    name: 'Ceifa Contínua', s: 3, a: 42, r: 19, multi: true,
    anim: [
      [0, 'ready'], [2, 'rWindBack', 'o'], [4, { p: 'rSlash', gh: 0.6 }, 'snap'], [7, { p: 'rLow', sa: 40, gh: 0.3 }, 'o'], [9, { p: 'rBack', gh: 0.6 }, 'snap'],
      [12, { p: 'rWindBack', gh: 0.3 }, 'o'], [14, { p: 'rSpin', sa: 0, gh: 1 }, 'snap'], [19, { sa: 360 }, 'l'], [24, { sa: 720, gh: 0.8 }, 'l'],
      [28, { p: 'rSlash', sa: 728, gh: 0.3 }, 'o'], [30, { p: 'rWhip', gh: 0.6 }, 'snap'], [35, { p: 'rPull', gh: 0.2 }, 'o'],
      [38, { p: 'rLow', spear: 1, sa: 760, gh: 0 }, 'o'], [42, { p: 'rUpperMid', sa: 680, gh: 1 }, 'snap'], [45, { p: 'rUpper', sa: 640 }, 'o'], [52, { p: 'rTaunt', sa: 625, gh: 0 }], [64, { p: 'ready', sa: 658 }, 'sine'],
    ],
    vel: [[0, 0], [3, 160], [13, 120], [26, 140], [29, 0], [40, 180], [44, 0]],
    hits: [
      { f: 4, n: 2, seg: R_SC, pad: 16, dmg: 20, stun: 16, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'slash', sfx: 'slash', ls: 0.15 },
      { f: 9, n: 2, seg: R_SC, pad: 16, dmg: 20, stun: 16, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'slash', sfx: 'slash', ls: 0.15 },
      { f: 15, n: 4, seg: R_ALL, pad: 16, dmg: 18, stun: 18, bstun: 10, kb: [70, 0], stop: 3, h: 'mid', fx: 'slash', sfx: 'slash', ls: 0.15 },
      { f: 21, n: 4, seg: R_ALL, pad: 16, dmg: 18, stun: 20, bstun: 10, kb: [70, 0], stop: 3, h: 'mid', fx: 'blood', sfx: 'slash', ls: 0.15 },
      { f: 30, n: 3, seg: ['eF', 'hF'], pad: 34, dmg: 26, stun: 22, bstun: 12, kb: [0, 0], pull: 120, stop: 4, h: 'mid', fx: 'blood', sfx: 'chainHit', ls: 0.15 },
      { f: 42, n: 4, seg: R_SC, pad: 20, dmg: 48, stun: 34, bstun: 16, kb: [200, -1050], akb: [200, -1050], stop: 10, h: 'mid', fx: 'bloodHuge', sfx: 'H', big: 2, ls: 0.4 },
    ],
    ev: [[30, 'chainWhip'], [42, 'bloodGeyser']],
    cancel: ['X'], cw: [44, 54],
  },
});

// anel de sangue ao cravar a foice no chão
PROJ.bloodRing = {
  life: 12, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 30, stun: 18, bstun: 10, kb: [300, -420], stop: 4, h: 'low', fx: 'blood', sfx: 'bloodHit', chip: 3, ls: 0.2 },
  init(M, P, F) { P.x = F.x + F.face * 40; P.y = 0; },
  box(P) { const r = 60 + P.t * 13; return [P.x - r, -70, r * 2, 70]; },
};

AI_PLUS.reaper = {
  poke: ['L1', 'LF', 'LD', 'KD', 'K', 'KF'], antiAir: ['HU', 'LU', 'KU', 'SU'], mid: ['SN', 'SF', 'LF', 'KF'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'L2', 'LC'], ['L1', 'L2', 'H'], ['K', 'KU'], ['LD', 'KB'], ['HB'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
};
