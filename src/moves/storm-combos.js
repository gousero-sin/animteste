// Lança da Tempestade — sequências de leve e de chute por direção (etapa 2 e combo fluido de cada direção).
// Leve: estocadas em passo-relâmpago (→), varreduras com o cabo e raio na lança fincada (↓), salto com a
// vara atrás do lançado e hélice no ar (↑), gancho que puxa e salto com a vara por cima do oponente (←).
// Chute: chutes apoiados na lança cravada como vara — hélice na vara, voadoras, martelo do alto.
'use strict';

Object.assign(CHAR_DEFS.storm.poses, stmPoseLib({
  // pendurado na lança cravada (a vara fica quase vertical, presa ao chão)
  spPoleSide: { hip: [18, -98], ln: -34, hd: 12, hF: [36, -34], hB: [18, -24], fF: [104, -86], fB: [-4, -34], spear: 1, sa: 98, sg: 40, sb: 12, sbw: 1 },
  spPoleSpinA: { hip: [12, -110], ln: -36, hd: 8, hF: [18, -50], hB: [8, -40], fF: [100, -96], fB: [84, -78], spear: 1, sa: 90, sg: 10, sb: 34, sbw: 1 },
  spPoleSpinB: { hip: [8, -114], ln: -6, hd: 0, hF: [10, -34], hB: [2, -24], fF: [36, -70], fB: [20, -60], spear: 1, sa: 90, sg: 10, sb: 34, sbw: 1 },
  // voadora: os dois pés e a ponta da lança vão juntos na frente, o corpo deitado atrás deles
  spFlyKick: { hip: [16, -112], ln: -40, hd: 14, hF: [40, -8], hB: [-34, -10], fF: [112, -96], fB: [84, -84], spear: 1, sa: -6, sg: 70, sb: -1 },
  // chutes baixos que pegam quem está caindo
  spScoopKick: { hip: [6, -60], ln: 20, hd: -12, hF: [36, 26], hB: [6, 32], fF: [80, -58], fB: [-42, 0], spear: 1, sa: 24, sg: 100, sb: 40 },
  spSweepKick: { hip: [-4, -44], ln: 30, hd: -6, hF: [32, 40], hB: [10, 46], fF: [96, -38], fB: [-40, 0], spear: 1, sa: 30, sg: 100, sb: 40 },
  // martelo: o calcanhar sobe alto e desce
  spAxeUp: { hip: [6, -92], ln: -18, hd: -8, hF: [20, -50], hB: [-28, 6], fF: [56, -178], fB: [-10, -30], spear: 1, sa: -60, sg: 100, sb: -1 },
  spAxeDown: { hip: [12, -86], ln: 22, hd: 10, hF: [16, -30], hB: [-30, 14], fF: [84, -28], fB: [-14, -36], spear: 1, sa: -40, sg: 100, sb: -1 },
  // chutes no ar com a lança girando por cima (hélice)
  spAirKickUp: { hip: [0, -88], ln: -28, hd: -14, hF: [12, -58], hB: [-30, 10], fF: [52, -156], fB: [-8, -40], spear: 1, sa: 0, sg: 105, sb: -1 },
  spScissorA: { hip: [0, -88], ln: -20, hd: -8, hF: [14, -58], hB: [-30, 8], fF: [80, -132], fB: [-24, -30], spear: 1, sa: 0, sg: 105, sb: -1 },
  spScissorB: { hip: [0, -88], ln: -24, hd: -8, hF: [14, -58], hB: [-30, 8], fF: [-10, -40], fB: [76, -140], spear: 1, sa: 0, sg: 105, sb: -1 },
  spDoubleUp: { hip: [0, -84], ln: -40, hd: -16, hF: [10, -60], hB: [-36, 0], fF: [84, -160], fB: [68, -150], spear: 1, sa: 0, sg: 105, sb: -1 },
  // calcanhar em gancho (com giro, o pé de trás vem para a frente)
  spHookKick: { hip: [8, -90], ln: 26, hd: 10, hF: [10, 16], hB: [-20, 30], fF: [22, 0], fB: [-106, -96], spear: 1, sa: -100, sg: 100, sb: -1 },
  // estocada para baixo no ar
  spAirSpike: { hip: [0, -88], ln: 36, hd: 22, hF: [44, 30], hB: [12, 24], fF: [-8, -40], fB: [-30, -30], spear: 1, sa: 68, sg: 84, sb: 20 },
  // por cima do oponente: pés para baixo, mãos na vara
  spVaultKick: { hip: [0, -88], ln: 14, hd: 12, hF: [24, -46], hB: [10, -36], fF: [50, 28], fB: [32, 18], spear: 1, sa: 100, sg: 30, sb: 10, sbw: 1 },
}));

const STV_LINE = ['sh', 'eF', 'hF', 'tip']; // do ombro à ponta: colado no oponente a investida acerta com o cabo
const STV_BOTH = [['kF', 'fF'], ['kB', 'fB']];
const STV_HEEL = ['kB', 'fB'];

// salto com a vara por cima do oponente: arco roteirizado (quadros f0..f0+n-1, altura h) que aterrissa
// do outro lado, a `gap` dele, virado para ele; encurralado na parede, volta do mesmo lado
function stormVault(M, F, O, f, f0, n, h, gap) {
  if (f === f0) {
    const side = O.x >= F.x ? 1 : -1, lim = ARENA.half - ARENA.wallPad;
    let x1 = O.x + side * gap;
    if (Math.abs(x1) > lim - 4) x1 = O.x - side * gap;
    F.vault = { x0: F.x, x1 };
  }
  const V = F.vault;
  if (!V || f < f0 || f >= f0 + n) return;
  const u = (f - f0 + 1) / n;
  const g = statsOf(F).gravity * F.grav;
  F.vx = (lerp(V.x0, V.x1, Ease.sine(u)) - F.x) / DT;
  F.vy = (-h * 4 * u * (1 - u) - F.y) / DT - g * DT;
  if (f === f0 + n - 1) { F.face = sgn(O.x - V.x1) || F.face; F.vault = null; }
}

Object.assign(MOVES.storm, {
  // ---------- leve → : avanço ----------
  // segundo passo-relâmpago: recolhe a lança e estoca de novo, avançando
  LF2: {
    name: 'Passo do Trovão', s: 6, a: 3, r: 15,
    anim: [[0, { p: 'spLunge', gh: 0.2 }], [3, { p: 'spDraw2', hip: [4, -70], gh: 0.3 }, 'o'], [6, { p: 'spLunge', hF: [90, -10], sa: -6, zap: 0.9, gh: 0.8 }, 'snap'], [9, { p: 'spLunge', zap: 0.6, gh: 0.3 }], [16, { p: 'spThrust', hip: [16, -66], zap: 0.3, gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 620], [7, 240], [10, 0]],
    hits: [{ f: 6, n: 3, seg: STV_LINE, pad: 15, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'pierce', sfx: 'L' }],
    ev: [[2, 'zapStep']],
  },
  // rajada de quatro estocadas andando e investida elétrica que arremessa na horizontal
  LCF: {
    name: 'Avalanche de Estocadas', s: 4, a: 28, r: 18, multi: true,
    anim: [
      [0, 'spLunge'], [2, { p: 'spDraw2', gh: 0.2 }, 'o'], [4, { p: 'spThrust', gh: 0.7, zap: 0.4 }, 'snap'],
      [6, { p: 'spDraw', gh: 0.2 }, 'o'], [8, { p: 'spThrust', hF: [66, -18], sa: -14, gh: 0.7 }, 'snap'],
      [10, { p: 'spDraw2', gh: 0.2 }, 'o'], [12, { p: 'spLowThrust', gh: 0.7 }, 'snap'],
      [14, { p: 'spDraw', gh: 0.2 }, 'o'], [16, { p: 'spThrust', hF: [68, -4], gh: 0.7, zap: 0.7 }, 'snap'],
      [20, { p: 'spTwirl', sa: 200, zap: 1, gh: 0.3 }, 'o'], [23, { p: 'spDraw', hip: [-16, -70], zap: 1, gh: 0 }, 'o'],
      [26, { p: 'spLunge', hF: [92, -4], zap: 1, gh: 1 }, 'snap'], [32, { p: 'spLunge', zap: 1, gh: 0.8 }], [38, { p: 'spLunge', hip: [20, -62], zap: 0.5, gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 240], [17, 220], [19, 0], [24, 0], [25, 1100], [30, 700], [33, 100], [35, 0]],
    hits: [
      { f: 4, n: 2, seg: STV_LINE, pad: 16, dmg: 17, stun: 16, bstun: 9, kb: [110, 0], stop: 3, h: 'mid', fx: 'pierce', sfx: 'L' },
      { f: 8, n: 2, seg: STV_LINE, pad: 16, dmg: 17, stun: 16, bstun: 9, kb: [110, 0], stop: 3, h: 'high', fx: 'pierce', sfx: 'L' },
      { f: 12, n: 2, seg: STV_LINE, pad: 16, dmg: 17, stun: 16, bstun: 9, kb: [110, 0], stop: 3, h: 'low', fx: 'pierce', sfx: 'L' },
      { f: 16, n: 2, seg: STV_LINE, pad: 16, dmg: 17, stun: 24, bstun: 10, kb: [90, 0], stop: 3, h: 'mid', fx: 'storm', sfx: 'zapHit' },
      { f: 26, n: 6, seg: STV_LINE, pad: 18, dmg: 56, stun: 34, bstun: 16, kb: [1050, -220], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'stormHuge', sfx: 'thunder', big: 2 },
    ],
    ev: [[20, 'skyCall'], [25, 'lightningDash']],
    cancel: ['X'], cw: [27, 40],
  },

  // ---------- leve ↓ : rasteira ----------
  // corte baixo com a lança varrendo rente ao chão
  LD2: {
    name: 'Corte Rasteiro', s: 6, a: 3, r: 15,
    anim: [[0, 'spLowThrust'], [3, { p: 'spLow', hip: [-16, -48], ln: 40, sa: 56, hF: [8, 34], gh: 0.2 }, 'o'], [6, { p: 'spSweep', hF: [66, 40], sa: 0, gh: 0.8 }, 'snap'], [9, { p: 'spSweep', gh: 0.3 }], [16, { p: 'spLow', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SV_LINE, pad: 15, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'slash', sfx: 'slash' }],
  },
  // estocada baixa, varredura que levanta, corte subindo e a lança cravada com raio no oponente (quica)
  LCD: {
    name: 'Raiz do Trovão', s: 4, a: 26, r: 22, multi: true,
    anim: [
      [0, 'spSweep'], [2, { p: 'spLow', sa: 30, gh: 0.2 }, 'o'], [4, { p: 'spLowThrust', gh: 0.7 }, 'snap'],
      [7, { p: 'spLow', sa: 60, hF: [14, 30] }, 'o'], [9, { p: 'spSweep', hF: [70, 42], sa: -2, gh: 0.8 }, 'snap'],
      [12, { p: 'spLow', sa: 20 }, 'o'], [15, { p: 'spUpper', zap: 0.5, gh: 0.7 }, 'snap'],
      [19, { p: 'spOver', hip: [-4, -90], zap: 1, gh: 0.2 }, 'o'], [23, { p: 'spOver', hip: [0, -96], zap: 1 }],
      [26, { p: 'spGroundStab', zap: 1, gh: 0.9 }, 'snap'], [34, { p: 'spGroundStab', zap: 0.8, gh: 0 }], [40, { p: 'spGroundStab', zap: 0.4, hip: [10, -60] }], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 200], [16, 160], [18, 0], [24, 0], [26, 220], [28, 0]],
    impulse: [[19, -380]],
    hits: [
      { f: 4, n: 2, seg: SV_LINE, pad: 15, dmg: 20, stun: 18, bstun: 9, kb: [70, 0], stop: 3, h: 'low', fx: 'pierce', sfx: 'L' },
      { f: 9, n: 3, seg: SV_LINE, pad: 16, dmg: 22, stun: 24, bstun: 10, kb: [50, -440], akb: [50, -420], stop: 4, h: 'low', fx: 'slash', sfx: 'slash' },
      { f: 15, n: 3, seg: SV_LINE, pad: 18, dmg: 20, stun: 26, bstun: 10, kb: [40, -600], akb: [40, -600], stop: 4, h: 'mid', fx: 'storm', sfx: 'zapHit' },
      { f: 26, n: 4, seg: SV_LINE, pad: 20, dmg: 52, stun: 34, bstun: 16, kb: [120, 950], akb: [120, 950], kd: true, gb: true, stop: 10, h: 'high', fx: 'stormHuge', sfx: 'thunder', big: 2 },
    ],
    ev: [[19, 'skyCall'], [26, 'spearSlam'], [27, 'skyToSpear']],
    cancel: ['X'], cw: [27, 40],
  },

  // ---------- leve ↑ : lançador ----------
  // crava a lança e salta com a vara atrás do lançado, estocando para cima
  LU2: {
    name: 'Vara ao Céu', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'spThrustUp'], [2, { p: 'svPlant', hip: [-8, -56], ln: 38 }, 'o'], [4, { p: 'svSwing', rot: 6 }, 'o'], [7, { p: 'spAirPoke', hF: [50, -28], sa: -38, zap: 0.8, gh: 0.8, rot: -8 }, 'snap'], [11, { p: 'spAirPoke', hF: [46, -32], sa: -44, zap: 0.5, gh: 0.3, rot: -6 }], [20, { p: 'stFall', sa: -66, rot: 0, gh: 0 }, 'sine'], [30, { p: 'stFall', sa: -66 }]],
    impulse: [[4, -860, 140]],
    hits: [{ f: 7, n: 4, seg: SV_LINE, pad: 18, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'pierce', sfx: 'L' }],
    ev: [[2, 'vaultPlant']],
  },
  // no ar: a lança vira hélice (três cortes subindo junto) e crava o oponente para baixo com raio
  LCU: {
    name: 'Hélice Trovejante', s: 3, a: 24, r: 16, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, { p: 'spAirPoke', hF: [46, -32], sa: -44 }], [2, { p: 'svHeli', sa: 0, gh: 0.4, zap: 0.6 }, 'o'],
      [5, { sa: 180 }, 'l'], [9, { sa: 360, fF: [30, -40] }, 'l'], [13, { sa: 540 }, 'l'], [17, { sa: 720 }, 'l'],
      [19, { p: 'spAirWind', sa: 760, hip: [0, -96], zap: 1, gh: 0.2 }, 'o'], [21, { p: 'spAirSpike', sa: 788, zap: 1, gh: 1, rot: 20 }, 'snap'],
      [27, { p: 'spAirSpike', sa: 788, zap: 0.8, gh: 0.6, rot: 30 }], [43, { p: 'spDiveDown', sa: 806, rot: 0, zap: 0.3, gh: 0 }, 'sine'],
    ],
    impulse: [[2, -760, 60], [21, 1300, 100]],
    hits: [
      { f: 5, n: 2, seg: ['butt', 'tip'], pad: 16, dmg: 20, stun: 26, kb: [30, -420], akb: [30, -460], stop: 3, h: 'mid', fx: 'storm', sfx: 'zapHit' },
      { f: 9, n: 2, seg: ['butt', 'tip'], pad: 16, dmg: 20, stun: 26, kb: [30, -420], akb: [30, -460], stop: 3, h: 'mid', fx: 'storm', sfx: 'zapHit' },
      { f: 13, n: 2, seg: ['butt', 'tip'], pad: 16, dmg: 20, stun: 28, kb: [30, -420], akb: [30, -420], stop: 3, h: 'mid', fx: 'storm', sfx: 'zapHit' },
      { f: 21, n: 6, seg: SV_LINE, pad: 20, dmg: 58, stun: 34, kb: [140, 1000], akb: [140, 1050], gb: true, stop: 10, h: 'high', fx: 'stormHuge', sfx: 'thunder', big: 2 },
    ],
    ev: [[2, 'heliSpin'], [17, 'zapCast'], [21, 'thunderDive']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'spearSlam', o: {}, mv: 'LCU' }); },
    cancel: ['X'], cw: [22, 34],
  },

  // ---------- leve ← : contra-giro ----------
  // gira o corpo com a lança estendida e engancha o oponente, puxando de volta
  LB2: {
    name: 'Giro do Gancho', s: 8, a: 4, r: 17,
    anim: [[0, 'spSlashBack'], [2, { p: 'spDraw2', turn: 0.15 }, 'o'], [5, { p: 'spSpinSlash', turn: 0.85, sa: 160, gh: 0.6 }, 'i2'], [8, { p: 'spPoint', turn: 2, hF: [72, -8], sa: -4, zap: 0.6, gh: 0.8 }, 'o'], [11, { p: 'spPoint', turn: 2, hF: [64, 0], sa: 8, gh: 0.3 }], [15, { p: 'spDraw2', turn: 2, hF: [6, 22], sa: 18, gh: 0.5 }, 'o'], [29, { p: 'ready', turn: 2, gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 320], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: SV_LINE, pad: 18, dmg: 30, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'pierce', sfx: 'slash' }],
    ev: [[3, 'twirlWind']],
  },
  // crava a lança e salta com a vara POR CIMA do oponente; do outro lado, corte giratório e investida
  LCB: {
    name: 'Salto Sobre o Trovão', s: 3, a: 40, r: 14, multi: true,
    anim: [
      [0, 'spDraw2'], [3, { p: 'svPlant', zap: 0.6, gh: 0.5 }, 'snap'], [6, { p: 'svLoad', gh: 0 }, 'o'],
      [8, { p: 'svSwing', rot: 30, gh: 0.5 }, 'o'], [13, { p: 'svOver', rot: 120, gh: 0.6 }], [18, { p: 'svOver', rot: 250, gh: 0.5 }], [23, { p: 'svLand', rot: 360, gh: 0 }, 'o'],
      [25, { p: 'spTwirl', rot: 360, sa: 120, gh: 0.4 }, 'o'], [27, { p: 'spSlashEnd', rot: 360, sa: 20, gh: 0.8 }, 'snap'],
      [29, { p: 'spDraw2', rot: 360, gh: 0.2 }, 'o'], [31, { p: 'spThrust', rot: 360, gh: 0.7, zap: 0.6 }, 'snap'],
      [34, { p: 'spDraw', rot: 360, hip: [-16, -70], zap: 1, gh: 0 }, 'o'], [38, { p: 'spLunge', rot: 360, hF: [92, -4], zap: 1, gh: 1 }, 'snap'],
      [44, { p: 'spLunge', rot: 360, zap: 0.6, gh: 0.5 }], [57, { p: 'ready', rot: 360, gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [2, 120], [5, 0], [24, 0], [29, 120], [36, 0], [37, 900], [42, 300], [45, 0]],
    noPush: [5, 24],
    script(M, F, O, f) { stormVault(M, F, O, f, 6, 17, 200, 96); },
    hits: [
      { f: 3, n: 2, seg: SV_LINE, pad: 16, dmg: 24, stun: 42, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'storm', sfx: 'zapHit' },
      { f: 27, n: 3, seg: SV_LINE, pad: 18, dmg: 26, stun: 24, bstun: 10, kb: [60, 0], stop: 4, h: 'mid', fx: 'slash', sfx: 'slash' },
      { f: 31, n: 2, seg: STV_LINE, pad: 16, dmg: 20, stun: 24, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'pierce', sfx: 'L' },
      { f: 38, n: 5, seg: STV_LINE, pad: 18, dmg: 56, stun: 34, bstun: 16, kb: [960, -240], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'stormHuge', sfx: 'thunder', big: 2 },
    ],
    ev: [[3, 'vaultPlant'], [34, 'skyCall'], [37, 'lightningDash']],
    cancel: ['X'], cw: [39, 50],
  },

  // ---------- chute parado ----------
  // finca a lança à frente e, pendurado nela, solta um chute lateral
  K2: {
    name: 'Chute na Vara', s: 8, a: 4, r: 17,
    anim: [[0, 'spKick'], [4, { p: 'spPoleKick0', hip: [-4, -52], ln: 42 }, 'o'], [8, { p: 'spPoleSide', gh: 0.7 }, 'snap'], [12, { p: 'spPoleSide', gh: 0.3 }], [19, { p: 'spLow', gh: 0 }, 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [3, 280], [9, 140], [12, 0]],
    hits: [{ f: 8, n: 4, seg: SV_KICK, pad: 20, dmg: 40, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'hit', sfx: 'K' }],
    ev: [[4, 'spearPlant']],
  },
  // gira em volta da lança cravada (hélice na vara): três chutes e um coice duplo elétrico que arremessa
  KC: {
    name: 'Hélice na Vara', s: 4, a: 30, r: 18, multi: true,
    anim: [
      [0, 'spPoleSide'], [3, { p: 'spPoleKick0', hip: [10, -64] }, 'o'],
      [6, { p: 'spPoleSpinA', turn: 0, gh: 0.7 }, 'snap'],
      [9, { p: 'spPoleSpinB', turn: 0.9, gh: 0.4 }, 'i2'], [12, { p: 'spPoleSpinB', turn: 1.6 }],
      [14, { p: 'spPoleSpinA', turn: 2, gh: 0.7 }, 'o'],
      [17, { p: 'spPoleSpinB', turn: 2.9, gh: 0.4 }, 'i2'], [20, { p: 'spPoleSpinB', turn: 3.6 }],
      [22, { p: 'spPoleSpinA', turn: 4, gh: 0.7, zap: 0.6 }, 'o'],
      [26, { p: 'spPoleSpinB', turn: 4, hip: [4, -122], zap: 1, gh: 0.2 }, 'o'],
      [30, { p: 'spPoleKick', turn: 4, zap: 1, gh: 1 }, 'snap'], [36, { p: 'spPoleKick', turn: 4, zap: 0.6, gh: 0.4 }],
      [42, { p: 'svLand', turn: 4, gh: 0 }, 'o'], [52, { p: 'ready', turn: 4 }, 'sine'],
    ],
    vel: [[0, 0], [2, 160], [5, 0], [28, 0], [30, 260], [34, 0]],
    hits: [
      { f: 6, n: 3, seg: STV_BOTH, pad: 20, dmg: 25, stun: 22, bstun: 10, kb: [90, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 14, n: 3, seg: STV_BOTH, pad: 20, dmg: 25, stun: 22, bstun: 10, kb: [90, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 22, n: 3, seg: STV_BOTH, pad: 20, dmg: 25, stun: 26, bstun: 10, kb: [90, 0], stop: 4, h: 'mid', fx: 'storm', sfx: 'K' },
      { f: 30, n: 5, seg: STV_BOTH, pad: 22, dmg: 60, stun: 34, bstun: 16, kb: [900, -560], akb: [900, -560], wb: true, stop: 10, h: 'mid', fx: 'stormHuge', sfx: 'thunder', big: 2 },
    ],
    ev: [[3, 'spearPlant'], [6, 'heliSpin'], [29, 'zapCast']],
    cancel: ['X'], cw: [31, 44],
  },

  // ---------- chute → : avanço ----------
  // pula com a vara e entra numa voadora de dois pés, alcançando quem foi empurrado
  KF2: {
    name: 'Salto na Vara', s: 7, a: 5, r: 18,
    anim: [[0, 'spPoleKick'], [3, { p: 'svPlant', hip: [10, -66] }, 'o'], [5, { p: 'svSwing', rot: 8, gh: 0.5 }, 'o'], [7, { p: 'spFlyKick', gh: 0.8 }, 'snap'], [12, { p: 'spFlyKick', gh: 0.3 }], [19, { p: 'svLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 760], [10, 520], [14, 0]],
    impulse: [[4, -420]],
    hits: [{ f: 7, n: 5, seg: STV_BOTH, pad: 22, dmg: 42, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'mid', fx: 'hit', sfx: 'K' }],
    ev: [[3, 'vaultPlant']],
  },
  // chute frontal, chute na vara, calcanhar girando e voadora elétrica que arremessa na horizontal
  KCF: {
    name: 'Investida de Chutes', s: 4, a: 30, r: 18, multi: true,
    anim: [
      [0, 'spFlyKick'], [2, { p: 'spKickChamber', gh: 0.2 }, 'o'], [5, { p: 'spKick', gh: 0.7 }, 'snap'],
      [8, { p: 'spPoleKick0', hip: [12, -66], gh: 0.2 }, 'o'], [11, { p: 'spPoleSide', gh: 0.7 }, 'snap'],
      [14, { p: 'spKickChamber', turn: 0.5, gh: 0.3 }, 'i2'], [17, { p: 'spHeelKick', turn: 1, gh: 0.8 }, 'snap'], [20, { p: 'spGuard', turn: 2, gh: 0.2 }, 'o'],
      [23, { p: 'spDraw', turn: 2, hip: [-14, -72], zap: 1 }, 'o'], [27, { p: 'spFlyKick', turn: 2, zap: 1, gh: 1 }, 'snap'],
      [33, { p: 'spFlyKick', turn: 2, zap: 0.7, gh: 0.6 }], [40, { p: 'svLand', turn: 2, gh: 0 }, 'o'], [52, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [2, 300], [20, 260], [22, 0], [25, 0], [26, 1200], [31, 800], [34, 100], [37, 0]],
    impulse: [[26, -380]],
    hits: [
      { f: 5, n: 3, seg: SV_KICK, pad: 20, dmg: 26, stun: 20, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 11, n: 3, seg: SV_KICK, pad: 20, dmg: 26, stun: 20, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 17, n: 3, seg: STV_HEEL, pad: 20, dmg: 26, stun: 26, bstun: 10, kb: [110, 0], stop: 4, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 27, n: 6, seg: STV_BOTH, pad: 22, dmg: 60, stun: 34, bstun: 16, kb: [1050, -240], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'stormHuge', sfx: 'thunder', big: 2 },
    ],
    ev: [[23, 'skyCall'], [26, 'lightningDash']],
    cancel: ['X'], cw: [28, 42],
  },

  // ---------- chute ↓ : rasteira ----------
  // agachado, o pé sobe rente ao chão e levanta de novo quem a varredura derrubou
  KD2: {
    name: 'Chute Levanta-Poeira', s: 5, a: 4, r: 17,
    anim: [[0, 'spSweep'], [2, { p: 'spLow', hip: [-16, -48], ln: 42, sa: 42, gh: 0.2 }, 'o'], [5, { p: 'spScoopKick', gh: 0.8 }, 'snap'], [9, { p: 'spScoopKick', gh: 0.3 }], [16, { p: 'spLow', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: SV_KICK, pad: 22, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'hit', sfx: 'K' }],
  },
  // três rasteiras mantendo o oponente no ar baixo, sobe na vara e desce o martelo com raio (quica)
  KCD: {
    name: 'Martelo da Vara', s: 4, a: 26, r: 20, multi: true,
    anim: [
      [0, 'spScoopKick'], [2, { p: 'spLow', sa: 30, gh: 0.2 }, 'o'], [4, { p: 'spSweepKick', fF: [96, -54], gh: 0.8 }, 'snap'],
      [7, { p: 'spLow', sa: 30 }, 'o'], [10, { p: 'spScoopKick', fF: [92, -84], gh: 0.8 }, 'snap'],
      [13, { p: 'spLow', sa: 30 }, 'o'], [16, { p: 'spScoopKick', hip: [8, -70], fF: [80, -118], gh: 0.8 }, 'snap'],
      [19, { p: 'svPlant', hip: [6, -64] }, 'o'], [21, { p: 'svSwing', rot: 0, gh: 0.4 }, 'o'], [24, { p: 'spAxeUp', zap: 1, gh: 0.3 }, 'o'],
      [27, { p: 'spAxeDown', zap: 1, gh: 1 }, 'snap'], [33, { p: 'spAxeDown', zap: 0.6, gh: 0.5 }], [40, { p: 'svLand', gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 220], [17, 180], [19, 0], [21, 160], [27, 60], [30, 0]],
    impulse: [[21, -780]],
    hits: [
      { f: 4, n: 3, seg: SV_KICK, pad: 22, dmg: 24, stun: 24, bstun: 10, kb: [60, -420], akb: [50, -440], stop: 4, h: 'low', fx: 'hit', sfx: 'K' },
      { f: 10, n: 3, seg: SV_KICK, pad: 22, dmg: 24, stun: 24, bstun: 10, kb: [60, -420], akb: [50, -460], stop: 4, h: 'low', fx: 'hit', sfx: 'K' },
      { f: 16, n: 3, seg: SV_KICK, pad: 22, dmg: 24, stun: 28, bstun: 10, kb: [50, -520], akb: [40, -620], stop: 4, h: 'mid', fx: 'storm', sfx: 'K' },
      { f: 27, n: 6, seg: SV_KICK, pad: 24, dmg: 60, stun: 34, bstun: 16, kb: [120, 1000], akb: [120, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'stormHuge', sfx: 'thunder', big: 2 },
    ],
    ev: [[19, 'spearPlant'], [24, 'skyCall'], [27, 'thunderKick']],
    cancel: ['X'], cw: [28, 42],
  },

  // ---------- chute ↑ : lançador ----------
  // a lança gira sobre a cabeça como hélice, sobe mais e chuta o lançado para cima de novo
  KU2: {
    name: 'Chute Hélice', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, { p: 'svHeli', sa: 0 }], [3, { p: 'svHeli', sa: 240, gh: 0.3 }, 'l'], [6, { p: 'spAirKickUp', sa: 480, gh: 0.8 }, 'snap'], [10, { p: 'spAirKickUp', sa: 600, gh: 0.3 }], [18, { p: 'stFall', sa: 654, gh: 0 }, 'o'], [28, { p: 'stFall', sa: 654 }]],
    impulse: [[2, -1000, 90]],
    hits: [{ f: 6, n: 4, seg: SV_KICK, pad: 24, dmg: 40, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'storm', sfx: 'K' }],
    ev: [[2, 'heliSpin']],
  },
  // ciclone: a hélice segura o voo, três chutes em tesoura e o chute duplo que lança alto com raio
  KCU: {
    name: 'Ciclone da Vara', s: 3, a: 26, r: 16, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'spAirKickUp'], [2, { p: 'svHeli', sa: 0, gh: 0.3 }, 'o'],
      [4, { p: 'spScissorA', sa: 160, gh: 0.8 }, 'snap'], [7, { p: 'svHeli', sa: 300 }, 'o'],
      [9, { p: 'spScissorB', sa: 460, gh: 0.8 }, 'snap'], [12, { p: 'svHeli', sa: 600 }, 'o'],
      [14, { p: 'spScissorA', sa: 760, gh: 0.8 }, 'snap'], [17, { p: 'spAirWind', sa: 860, zap: 1, gh: 0.2 }, 'o'],
      [22, { p: 'spDoubleUp', sa: 900, zap: 1, gh: 1, rot: 4 }, 'snap'], [28, { p: 'spDoubleUp', sa: 900, zap: 0.7, gh: 0.5, rot: -24 }],
      [45, { p: 'stFall', sa: 1014, rot: 0, gh: 0 }, 'sine'],
    ],
    impulse: [[2, -700, 40], [12, -560, 20]],
    hits: [
      { f: 4, n: 3, seg: STV_BOTH, pad: 22, dmg: 24, stun: 26, kb: [30, -480], akb: [30, -500], stop: 3, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 9, n: 3, seg: STV_BOTH, pad: 22, dmg: 24, stun: 26, kb: [30, -480], akb: [30, -500], stop: 3, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 14, n: 3, seg: STV_BOTH, pad: 22, dmg: 24, stun: 28, kb: [30, -480], akb: [30, -480], stop: 3, h: 'mid', fx: 'storm', sfx: 'K' },
      { f: 22, n: 5, seg: STV_BOTH, pad: 24, dmg: 58, stun: 36, kb: [260, -1200], akb: [260, -1200], stop: 10, h: 'mid', fx: 'stormHuge', sfx: 'thunder', big: 2 },
    ],
    ev: [[2, 'heliSpin'], [12, 'heliSpin'], [22, 'skyToSpear']],
    cancel: ['X'], cw: [23, 36],
  },

  // ---------- chute ← : contra-giro ----------
  // dispara girando e engancha o oponente com o calcanhar, trazendo-o de volta
  KB2: {
    name: 'Gancho Relâmpago', s: 6, a: 4, r: 18,
    anim: [[0, { p: 'spHeelKick', turn: 2 }], [3, { p: 'spKickChamber', turn: 2.5, gh: 0.4 }, 'i2'], [6, { p: 'spHookKick', turn: 3, gh: 0.9, zap: 0.5 }, 'snap'], [10, { p: 'spHookKick', turn: 3.15, gh: 0.3 }], [17, { p: 'spGuard', turn: 4, gh: 0 }, 'o'], [28, { p: 'ready', turn: 4 }, 'sine']],
    vel: [[0, 0], [2, 960], [7, 360], [10, 0]],
    hits: [{ f: 6, n: 4, seg: STV_HEEL, pad: 22, dmg: 40, stun: 26, bstun: 13, kb: [0, 0], akb: [0, -300], pullTo: 80, stop: 5, h: 'high', fx: 'hit', sfx: 'K' }],
    ev: [[2, 'zapStep']],
  },
  // chute que prende, voo com a vara por cima (pés na cabeça dele), calcanhar girando e voadora de volta
  KCB: {
    name: 'Voo Sobre a Vara', s: 3, a: 38, r: 14, multi: true,
    anim: [
      [0, 'spHookKick'], [3, { p: 'spKick', gh: 0.7 }, 'snap'],
      [6, { p: 'svPlant', gh: 0.2 }, 'o'], [9, { p: 'svSwing', gh: 0.5 }, 'o'], [13, { p: 'spVaultKick', gh: 0.8 }, 'o'], [16, { p: 'spVaultKick', gh: 0.5 }],
      [20, { p: 'svOver', rot: 200, gh: 0.4 }, 'i2'], [24, { p: 'svLand', rot: 360, gh: 0 }, 'o2'],
      [25, { p: 'spKickChamber', rot: 360, turn: 0.5 }, 'i2'], [27, { p: 'spHeelKick', fB: [-92, -112], rot: 360, turn: 1, gh: 0.8 }, 'snap'], [30, { p: 'spGuard', rot: 360, turn: 2 }, 'o'],
      [33, { p: 'spDraw', rot: 360, turn: 2, zap: 1, hip: [-14, -72] }, 'o'], [36, { p: 'spFlyKick', rot: 360, turn: 2, zap: 1, gh: 1 }, 'snap'],
      [42, { p: 'spFlyKick', rot: 360, turn: 2, zap: 0.6, gh: 0.4 }], [55, { p: 'ready', rot: 360, turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [2, 140], [5, 0], [25, 0], [27, 100], [32, 0], [35, 1000], [40, 400], [43, 0]],
    impulse: [[35, -360]],
    noPush: [6, 25],
    script(M, F, O, f) { stormVault(M, F, O, f, 7, 17, 210, 86); },
    hits: [
      { f: 3, n: 3, seg: SV_KICK, pad: 20, dmg: 24, stun: 46, bstun: 12, kb: [0, 0], akb: [0, -560], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 14, n: 5, seg: STV_BOTH, pad: 22, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -320], stop: 4, h: 'high', fx: 'storm', sfx: 'K' },
      { f: 27, n: 3, seg: STV_HEEL, pad: 22, dmg: 26, stun: 26, bstun: 10, kb: [120, 0], akb: [120, -520], stop: 4, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 36, n: 5, seg: STV_BOTH, pad: 22, dmg: 58, stun: 34, bstun: 16, kb: [1000, -240], akb: [1000, -260], wb: true, stop: 10, h: 'mid', fx: 'stormHuge', sfx: 'thunder', big: 2 },
    ],
    ev: [[6, 'vaultPlant'], [33, 'skyCall'], [35, 'lightningDash']],
    cancel: ['X'], cw: [37, 50],
  },
});
