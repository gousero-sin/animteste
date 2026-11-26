// Lança da Tempestade — golpes por direção, combo fluido e locomoção própria: o pulo crava a
// lança no chão e usa como vara (vai mais alto), o pulo duplo gira a lança como hélice, o dash
// aéreo vira relâmpago e na parede a lança fica cravada.
'use strict';

Object.assign(CHAR_DEFS.storm.poses, stmPoseLib({
  // locomoção: crava a ponta à frente com as duas mãos no alto da haste, afunda e salta por cima dela
  svPlant: { hip: [2, -60], ln: 30, hd: -8, hF: [40, -14], hB: [12, 2], fF: [34, 0], fB: [-42, 0], spear: 1, sa: 62, sg: 46, sb: 14, sbw: 1 },
  svLoad: { hip: [6, -52], ln: 38, hd: -10, hF: [42, -22], hB: [16, -8], fF: [36, 0], fB: [-36, 0], spear: 1, sa: 66, sg: 42, sb: 10, sbw: 1 },
  svSwing: { hip: [0, -88], ln: -14, hd: -8, hF: [18, -60], hB: [8, -50], fF: [42, -56], fB: [24, -38], spear: 1, sa: 94, sg: 36, sb: 8, sbw: 1 },
  svOver: { hip: [0, -88], ln: 20, hd: 6, hF: [22, -44], hB: [8, -32], fF: [52, -62], fB: [36, -74], spear: 1, sa: 112, sg: 40, sb: 10, sbw: 1 },
  // solta a vara puxando-a para cima: no alto do salto a lança fica em pé
  svRelease: { hip: [0, -90], ln: 6, hd: -6, hF: [30, -30], hB: [-30, -4], fF: [28, -30], fB: [-14, -12], spear: 1, sa: -66, sg: 100, sb: -1 },
  svHeli: { hip: [0, -90], ln: 4, hd: -10, hF: [14, -58], hB: [-32, 8], fF: [24, -46], fB: [2, -30], spear: 1, sa: 0, sg: 105, sb: -1 },
  // relâmpago no ar: o corpo deita atrás da ponta
  svAirDash: { hip: [0, -88], ln: 58, hd: -24, hF: [54, 6], hB: [-40, 16], fF: [-26, -30], fB: [-56, -16], spear: 1, sa: 2, sg: 60, sb: -1, zap: 1 },
  svAirDashB: { hip: [0, -88], ln: -28, hd: 8, hF: [34, -12], hB: [6, 14], fF: [36, -18], fB: [-6, -40], spear: 1, sa: -44, sg: 110, sb: -1, zap: 0.6 },
  svWall: { hip: [-12, -84], ln: -8, hd: 8, hF: [-34, -20], hB: [26, 6], fF: [10, -36], fB: [-28, -10], spear: 1, sa: 168, sg: 70, sb: -1 },
  svWallPush: { hip: [10, -88], ln: 34, hd: -14, hF: [-30, 24], hB: [-46, 8], fF: [14, -48], fB: [-44, -10], spear: 1, sa: 200, sg: 100, sb: -1 },
  // pouso: afunda e a ponta desce até o chão à frente, o conto alto atrás
  svLand: { hip: [-6, -54], ln: 28, hd: -8, hF: [40, 22], hB: [6, 30], fF: [46, 0], fB: [-46, 0], spear: 1, sa: 50, sg: 70, sb: 18, sbw: 1 },
  // golpes
  spSlashBack: { hip: [-14, -80], ln: -14, hd: 4, hF: [60, -6], hB: [-30, 20], fF: [26, -6], fB: [-40, 0], spear: 1, sa: 16, sg: 120, sb: -1 },
  spGroundStab: { hip: [12, -54], ln: 42, hd: -4, hF: [60, 18], hB: [30, 26], fF: [58, 0], fB: [-50, 0], spear: 1, sa: 62, sg: 50, sb: 20 },
  spSpinSlash: { hip: [0, -78], ln: 6, hd: 0, hF: [62, -10], hB: [-30, 20], fF: [40, 0], fB: [-40, 0], spear: 1, sa: 0, sg: 120, sb: -1 },
  spSlashEnd: { hip: [10, -70], ln: 22, hd: -6, hF: [62, 10], hB: [-38, 24], fF: [52, 0], fB: [-48, 0], spear: 1, sa: 20, sg: 110, sb: -1 },
  spPoleKick0: { hip: [10, -62], ln: 30, hd: -8, hF: [42, -14], hB: [14, -2], fF: [40, 0], fB: [-36, 0], spear: 1, sa: 60, sg: 46, sb: 12, sbw: 1 },
  spPoleKick: { hip: [24, -104], ln: -42, hd: 12, hF: [30, -52], hB: [16, -42], fF: [100, -70], fB: [90, -58], spear: 1, sa: 100, sg: 30, sb: 10, sbw: 1 },
  spFlipKick: { hip: [0, -96], ln: -20, hd: -10, hF: [-10, -30], hB: [-30, -10], fF: [40, -124], fB: [-10, -30], spear: 1, sa: 100, sg: 60, sb: -1 },
  spKickChamber: { hip: [-6, -86], ln: 8, hd: 0, hF: [20, 10], hB: [-24, 24], fF: [28, 0], fB: [-30, -44], spear: 1, sa: -96, sg: 100, sb: -1 },
  spHeelKick: { hip: [8, -88], ln: 22, hd: 8, hF: [12, 12], hB: [-18, 30], fF: [22, 0], fB: [-98, -78], spear: 1, sa: -100, sg: 100, sb: -1 },
  spAirDown: { hip: [0, -88], ln: 26, hd: 14, hF: [44, 24], hB: [8, 30], fF: [10, -36], fB: [-20, -24], spear: 1, sa: 56, sg: 70, sb: 20 },
  spDiveDown: { hip: [0, -88], ln: 10, hd: 20, hF: [20, 40], hB: [0, 30], fF: [-10, -60], fB: [-30, -50], spear: 1, sa: 86, sg: 60, sb: 20 },
  spDiveKick: { hip: [0, -88], ln: -30, hd: 10, hF: [-6, -20], hB: [-40, -10], fF: [62, 32], fB: [-20, -40], spear: 1, sa: -100, sg: 100, sb: -1 },
  spAirThrowDown: { hip: [0, -88], ln: 30, hd: 24, hF: [30, 50], hB: [-30, -20], fF: [20, -40], fB: [-16, -24], spear: 1, sa: 90, sg: 100, sb: -1 },
}));

const SV_CARRY = { p: 'stRise' };
const SV_FALL = { p: 'stFall' };

Object.assign(CHAR_DEFS.storm.anims, {
  // salto com vara: crava a lança à frente, passa por cima dela e solta no alto
  prejump: { k: [[0, 'ready'], [3, 'svPlant', 'o'], [6, 'svLoad', 'sine']], blend: 2 },
  jump: { k: [[0, 'svSwing'], [5, { p: 'svOver', rot: 26 }, 'o'], [10, { p: 'svRelease', rot: 0 }, 'sine'], [18, SV_CARRY, 'sine']], blend: 1 },
  jumpB: { k: [[0, { p: 'svSwing', ln: -24 }], [5, { p: 'svOver', rot: -20, ln: -6 }, 'o'], [10, { p: 'svRelease', rot: 0, ln: -10 }, 'sine'], [18, SV_CARRY, 'sine']], blend: 1 },
  // pulo duplo: a lança gira sobre a cabeça como hélice
  jump2: { k: [[0, { p: 'svHeli', sa: 0 }], [6, { sa: 300 }, 'l'], [12, { sa: 600, fF: [20, -30] }, 'l'], [20, { p: 'stFall', sa: 654 }, 'o']], blend: 2 },
  jump2b: { k: [[0, { p: 'svHeli', sa: 0, ln: -10 }], [6, { sa: -300 }, 'l'], [12, { sa: -600 }, 'l'], [20, { p: 'stFall', sa: -786 }, 'o']], blend: 2 },
  land: { k: [[0, { p: 'svLand', sq: 0.84 }], [4, { p: 'svLand', sq: 0.98 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
  airdash: { k: [[0, { p: 'svAirDash', gh: 1 }], [3, { p: 'svAirDash', gh: 1, ln: 58 }, 'o'], [9, { p: 'svAirDash', gh: 0.7 }], [14, { p: 'stFall', sa: -66, gh: 0, zap: 0.2 }, 'sine']], blend: 1 },
  airdashB: { k: [[0, { p: 'svAirDashB', gh: 0.9 }], [3, { p: 'svAirDashB', gh: 0.9, ln: -32 }, 'o'], [9, { gh: 0.5 }], [14, { p: 'stFall', sa: -66, gh: 0, zap: 0.2 }, 'sine']], blend: 1 },
  // lança cravada na parede: o corpo fica pendurado nela
  wallSlide: { k: [[0, { p: 'svWall', sq: 0.94 }], [4, { p: 'svWall', sq: 1 }, 'o'], [30, { p: 'svWall', hd: 12, hip: [-12, -80] }, 'sine']], blend: 2 },
  wallJump: {
    k: [[0, { p: 'svWall' }], [3, { p: 'svWallPush' }, 'snap'], [8, { p: 'svHeli', rot: 140, sa: 160 }, 'o'], [15, { p: 'svHeli', rot: 300, sa: 300 }], [21, { p: 'stFall', rot: 360, sa: 294 }, 'sine']],
    blend: 1,
  },
});

// respiração da guarda: no desenho a base afunda (joelhos mais dobrados, tronco atrás da haste, queixo baixo) sem
// mexer na postura de colisão; a ponta ronda os olhos do oponente em pequenos círculos e estala
const STM_SINK = 6, STM_SINK_LN = 4, STM_SINK_HD = 4;
CHAR_DEFS.storm.look.idleFn = (out, t) => {
  out[PX['hip.1']] += STM_SINK;
  out[PX.ln] += STM_SINK_LN;
  out[PX.hd] += STM_SINK_HD;
  out[PX.sa] += Math.sin(t * 2.3) * 3;
  out[PX['hF.0']] += Math.cos(t * 2.3) * 1.4;
  out[PX['hF.1']] += Math.sin(t * 2.3 - 0.6) * 1.6;
  out[PX.zap] = 0.12 + 0.18 * Math.max(0, Math.sin(t * 5.1)) * Math.max(0, Math.sin(t * 1.7));
};
CHAR_DEFS.storm.look.gait = {
  // andar de lanceiro: passos baixos e rasantes, a ponta parada na linha do oponente
  walk: { D: 128, lift: 10, bob: 1.5, fn: (out, ph) => { out[PX['hip.1']] += STM_SINK; out[PX.ln] += STM_SINK_LN; out[PX.sa] -= Math.sin(TAU * ph * 2) * 1.5; } },
  run: { D: 270, lift: 40, bob: 6, fn: (out, ph) => { out[PX.sa] += Math.sin(TAU * ph * 2) * 4; out[PX.ln] += 4; } },
};

const SV_LINE = ['eF', 'hF', 'tip'];
const SV_KICK = ['kF', 'fF'];

Object.assign(MOVES.storm, {
  LF: {
    name: 'Passo Relâmpago', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [4, { p: 'spDraw', hip: [-20, -66], ln: -18, hF: [-20, 24], sa: -12 }, 'o'], [7, { p: 'spLunge', zap: 0.8, gh: 0.6 }, 'snap'], [10, { p: 'spLunge', gh: 0.3 }], [16, { p: 'spLunge', hip: [18, -64], gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [5, 520], [9, 220], [12, 0]],
    // do ombro à ponta: colado no oponente a investida ainda acerta com o cabo
    hits: [{ f: 7, n: 3, seg: ['sh', 'eF', 'hF', 'tip'], pad: 14, dmg: 42, stun: 19, bstun: 11, kb: [240, 0], stop: 4, h: 'mid', fx: 'pierce', sfx: 'L' }],
  },
  LU: {
    name: 'Estocada ao Céu', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, { p: 'spLow', hip: [-12, -50], ln: 38, sa: 30 }, 'o'], [6, { p: 'spThrustUp', hip: [6, -70], sa: -62, zap: 0.5 }, 'snap'], [10, { sa: -66 }], [16, { p: 'spThrustUp', hip: [4, -66], sa: -80 }, 'o'], [24, 'ready', 'sine']],
    hits: [{ f: 6, n: 4, seg: SV_LINE, pad: 16, dmg: 40, stun: 22, bstun: 11, kb: [60, -560], akb: [80, -640], stop: 4, h: 'high', fx: 'pierce', sfx: 'L' }],
  },
  LD: {
    name: 'Estocada Rasteira', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, { p: 'spLow', hip: [-18, -46], ln: 42, sa: 24 }, 'o'], [6, 'spLowThrust', 'snap'], [9, 'spLowThrust'], [15, 'spLow', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [4, 160], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SV_LINE, pad: 14, dmg: 36, stun: 18, bstun: 11, kb: [180, 0], stop: 4, h: 'low', fx: 'pierce', sfx: 'L' }],
  },
  LB: {
    name: 'Recuo da Lança', s: 5, a: 5, r: 14,
    anim: [[0, 'ready'], [3, { p: 'hopBack', hF: [20, -30], sa: -70 }, 'o'], [5, { p: 'spSlashBack', sa: -10 }, 'snap'], [9, { p: 'spSlashBack', sa: 30 }], [16, { p: 'spSlashBack', sa: 40, hip: [-10, -78] }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, -460], [8, -220], [12, 0]],
    hits: [{ f: 5, n: 5, seg: SV_LINE, pad: 16, dmg: 38, stun: 18, bstun: 12, kb: [320, 0], stop: 4, h: 'mid', fx: 'slash', sfx: 'slash' }],
  },
  HD: {
    name: 'Lança Fincada', s: 14, a: 6, r: 22,
    anim: [[0, 'ready'], [8, { p: 'spOver', hip: [-16, -82], ln: -24, hF: [-12, -68], sa: -174, zap: 0.8 }, 'o'], [14, { p: 'spGroundStab', zap: 1 }, 'snap'], [20, 'spGroundStab'], [30, { p: 'spGroundStab', zap: 0.4, hip: [10, -60] }], [42, 'ready', 'sine']],
    vel: [[0, 0], [12, 0], [14, 180], [17, 0]],
    hits: [{ f: 14, n: 3, seg: SV_LINE, pad: 18, dmg: 70, stun: 24, bstun: 15, kb: [240, -200], kd: true, stop: 7, h: 'low', fx: 'stormBig', sfx: 'H', big: 1, g: 30 }],
    proj: [[15, 'stormLine']],
    ev: [[14, 'spearSlam']],
  },
  HB: {
    name: 'Giro Reverso', s: 15, a: 7, r: 18,
    anim: [
      [0, 'ready'], [6, { p: 'spDraw2', turn: 0 }, 'o'], [10, { p: 'spTwirl', turn: 0.55, sa: 80 }, 'i2'], [14, { p: 'spSpinSlash', turn: 1.15, sa: 170 }],
      [18, { p: 'spSpinSlash', turn: 1.75, sa: 330, gh: 0.7 }, 'o'], [22, { p: 'spSlashEnd', turn: 2, sa: 380, gh: 0 }], [40, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [10, 140], [20, 60], [24, 0]],
    hits: [{ f: 17, n: 5, seg: SV_LINE, pad: 18, dmg: 82, stun: 26, bstun: 16, kb: [720, -260], wb: true, stop: 8, h: 'mid', fx: 'stormBig', sfx: 'H', big: 1 }],
  },
  KF: {
    name: 'Chute com Vara', s: 10, a: 6, r: 20,
    anim: [[0, 'ready'], [5, { p: 'spPoleKick0', hip: [-6, -52], ln: 44, hF: [30, -10] }, 'o'], [10, { p: 'spPoleKick', zap: 0.5 }, 'snap'], [16, 'spPoleKick'], [24, { p: 'spLow' }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [6, 0], [9, 440], [16, 260], [20, 0]],
    hits: [{ f: 10, n: 6, seg: [['kF', 'fF'], ['kB', 'fB']], pad: 20, dmg: 66, stun: 24, bstun: 14, kb: [600, 0], stop: 6, h: 'mid', fx: 'hit', sfx: 'K', big: 1 }],
  },
  KU: {
    name: 'Vara Ascendente', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, { p: 'spPlant', hip: [8, -66] }, 'o'], [8, { p: 'spFlipKick', rot: -20, fF: [86, -110] }, 'snap'], [13, { p: 'spFlipKick', rot: -150 }], [21, { p: 'stFall', sa: -66, rot: -360 }, 'o2'], [35, { p: 'ready', rot: -360 }, 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -900, 60]],
    hits: [{ f: 8, n: 5, seg: SV_KICK, pad: 20, dmg: 60, stun: 30, kb: [90, -1150], akb: [90, -1100], stop: 6, h: 'mid', fx: 'storm', sfx: 'K', big: 1 }],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Chute Giratório', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'spKickChamber', turn: 0.5 }, 'i2'], [9, { p: 'spHeelKick', turn: 1 }, 'snap'], [14, { p: 'spHeelKick', turn: 1.15 }], [21, { p: 'spGuard', turn: 2 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: ['kB', 'fB'], pad: 20, dmg: 64, stun: 24, bstun: 15, kb: [560, -380], stop: 6, h: 'high', fx: 'hit', sfx: 'K', big: 1 }],
  },
  JLD: {
    name: 'Estocada Descendente', s: 5, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, SV_CARRY], [3, { p: 'spAirPoke', ln: -20, hF: [-8, -18], sa: -35 }, 'o'], [5, 'spAirDown', 'snap'], [9, 'spAirDown'], [21, SV_FALL, 'sine']],
    hits: [{ f: 5, n: 4, seg: SV_LINE, pad: 15, dmg: 38, stun: 18, kb: [160, -100], akb: [180, 280], stop: 4, h: 'high', fx: 'pierce', sfx: 'L' }],
  },
  JHD: {
    name: 'Queda da Lança', s: 9, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, SV_CARRY], [6, { p: 'spAirWind', zap: 1, sa: -60 }, 'o'], [9, { p: 'spDiveDown', zap: 1, gh: 0.8 }, 'snap'], [23, { p: 'spDiveDown', gh: 0.5 }], [35, SV_FALL, 'sine']],
    impulse: [[9, 1650, 120]],
    hits: [{ f: 9, n: 14, seg: SV_LINE, pad: 18, dmg: 72, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 7, h: 'high', fx: 'stormBig', sfx: 'H', big: 1 }],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'stormShock', {}); },
    ev: [[9, 'zapCast']],
  },
  JKD: {
    name: 'Chute Diagonal Elétrico', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, SV_CARRY], [4, { p: 'tuck', hF: [20, 10] }, 'o'], [6, { p: 'spDiveKick', zap: 0.8, gh: 0.7 }, 'snap'], [22, { p: 'spDiveKick', gh: 0.4 }], [32, SV_FALL, 'sine']],
    impulse: [[6, 1150, 880]],
    hitBounce: [260, 760],
    hits: [{ f: 6, n: 16, seg: SV_KICK, pad: 20, dmg: 50, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'storm', sfx: 'K' }],
  },
  SB: {
    name: 'Vento Contrário', s: 6, a: 12, r: 16, special: true,
    anim: [[0, 'ready'], [4, { p: 'hopBack', hF: [30, -24], sa: 0 }, 'o'], [8, { p: 'spTwirl', sa: 360, zap: 0.6 }, 'l'], [13, { sa: 720 }, 'l'], [18, { sa: 1080 }, 'l'], [34, { p: 'ready', sa: 1068 }, 'sine']],
    vel: [[0, -520], [10, -260], [16, 0]],
    reflect: [6, 18], reflectBox: [-20, -240, 200, 240],
    proj: [[10, 'stormGust']],
    ev: [[8, 'twirlWind']],
  },
  JSD: {
    name: 'Raio Descendente', s: 8, a: 2, r: 20, air: true, special: true, landLag: 8,
    anim: [[0, SV_CARRY], [5, { p: 'spAirWind', zap: 1 }, 'o'], [8, { p: 'spAirThrowDown', zap: 1 }, 'snap'], [14, 'spAirThrowDown'], [30, SV_FALL, 'sine']],
    impulse: [[8, -260, 0]],
    proj: [[8, 'boltBeam']],
    ev: [[5, 'zapCast']],
  },
  // combo fluido: três estocadas, giro completo e lançamento com raio
  LC: {
    name: 'Tempestade de Estocadas', s: 4, a: 40, r: 22, multi: true,
    anim: [
      [0, 'ready'], [3, 'spDraw', 'o'], [5, { p: 'spThrust', gh: 0.6, zap: 0.5 }, 'snap'], [8, { p: 'spDraw2', gh: 0.3 }, 'o'],
      [10, { p: 'spThrust', hF: [66, -14], sa: -12, gh: 0.6 }, 'snap'], [13, { p: 'spDraw', gh: 0.3 }, 'o'], [15, { p: 'spLowThrust', gh: 0.6 }, 'snap'],
      [19, { p: 'spTwirl', turn: 0.5, sa: 60, gh: 0.4 }, 'i2'], [24, { p: 'spSpinSlash', turn: 1.55, sa: 300, gh: 0.8 }], [28, { p: 'spSlashEnd', turn: 2, sa: 360, gh: 0.3 }, 'o'],
      [32, { p: 'spLow', turn: 2, sa: 380, zap: 1, gh: 0 }, 'o'], [36, { p: 'spThrustUp', turn: 2, sa: 300, zap: 1, gh: 1 }, 'snap'], [42, { p: 'spThrustUp', turn: 2, sa: 290 }],
      [54, { p: 'spThrustUp', turn: 2, sa: 280, zap: 0.4, gh: 0 }, 'o'], [66, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [4, 180], [18, 140], [22, 60], [33, 200], [38, 0]],
    hits: [
      { f: 5, n: 2, seg: SV_LINE, pad: 16, dmg: 22, stun: 16, bstun: 10, kb: [70, 0], stop: 3, h: 'mid', fx: 'pierce', sfx: 'L' },
      { f: 10, n: 2, seg: SV_LINE, pad: 16, dmg: 22, stun: 16, bstun: 10, kb: [70, 0], stop: 3, h: 'high', fx: 'pierce', sfx: 'L' },
      { f: 15, n: 2, seg: SV_LINE, pad: 16, dmg: 22, stun: 18, bstun: 10, kb: [80, 0], stop: 3, h: 'low', fx: 'pierce', sfx: 'L' },
      { f: 23, n: 5, seg: SV_LINE, pad: 18, dmg: 30, stun: 24, bstun: 12, kb: [90, 0], stop: 4, h: 'mid', fx: 'slash', sfx: 'slash' },
      { f: 36, n: 4, seg: SV_LINE, pad: 18, dmg: 46, stun: 34, bstun: 16, kb: [280, -1000], akb: [280, -1000], stop: 10, h: 'mid', fx: 'stormHuge', sfx: 'thunder', big: 2 },
    ],
    ev: [[34, 'skyToSpear']],
    cancel: ['X'], cw: [40, 52],
  },
});

// rajada de vento do giro para trás: empurra e devolve projéteis
PROJ.stormGust = {
  life: 16, hits: 1, w: 130, h: 160, noClash: true,
  hit: { dmg: 22, stun: 16, bstun: 12, kb: [760, -120], stop: 4, h: 'mid', fx: 'storm', sfx: 'whoosh', push: 2 },
  init(M, P, F) { P.x = F.x + F.face * 90; P.y = F.y - 90; P.vx = F.face * 900; },
};
// raio que corre pelo chão a partir da lança fincada
PROJ.stormLine = {
  life: 20, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 34, stun: 20, bstun: 12, kb: [260, -380], stop: 4, h: 'low', fx: 'storm', sfx: 'zapHit', chip: 4 },
  init(M, P, F) { P.x = F.x + F.face * 120; P.y = 0; P.vx = F.face * 980; },
  box(P) { return [P.x - 46, -64, 92, 64]; },
};
// coluna de raio debaixo de quem está no ar
PROJ.boltBeam = {
  life: 16, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 64, stun: 24, bstun: 14, kb: [140, -420], akb: [140, 700], gb: true, stop: 7, h: 'high', fx: 'stormBig', sfx: 'thunder', big: 1, chip: 6 },
  init(M, P, F) { P.x = F.x + F.face * 30; P.y = F.y - 40; P.top = F.y - 40; },
  box(P) { return [P.x - 44, P.top, 88, -P.top + 10]; },
  active(P) { return P.t >= 2 && P.t < 10; },
};

AI_PLUS.storm = {
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'HF'], antiAir: ['HU', 'LU', 'KU', 'SN'], far: ['SD', 'LF'], mid: ['SF', 'HF', 'SD', 'KF'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'L2', 'LC'], ['L1', 'L2', 'H'], ['K', 'KU'], ['LD', 'KB'], ['HB']],
};

// frases curtas da lista de golpes (só texto: nada aqui muda o golpe)
Object.assign(MOVES.storm.SN, { desc: 'Gira a lança na frente do corpo: rebate projéteis e corta quatro vezes.' });
Object.assign(MOVES.storm.SF, { desc: 'Vira relâmpago e atravessa o oponente com a lança; o arranque é invulnerável.' });
Object.assign(MOVES.storm.SU, { desc: 'Crava a lança, salta por cima dela e mergulha; o pouso solta um choque no chão.' });
Object.assign(MOVES.storm.SD, { desc: 'Chama um raio do céu em cima do oponente, onde ele estiver.' });
Object.assign(MOVES.storm.SB, { desc: 'Salta para trás girando a lança: rebate projéteis e solta uma rajada.' });
Object.assign(MOVES.storm.JS, { desc: 'No ar, arremessa um relâmpago em diagonal para baixo.' });
Object.assign(MOVES.storm.JSD, { desc: 'No ar, abre uma coluna de raio até o chão embaixo dele.' });
Object.assign(MOVES.storm.X, { desc: 'Arremessa a lança carregada: ela crava o oponente e três raios caem nela.' });
