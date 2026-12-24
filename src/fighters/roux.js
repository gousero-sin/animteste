// Roux, o Colecionador de Deuses (MOTOR 5.0 + 3DMatrix) · refeito em 22/12/2026. Outros vampiros querem sangue; Roux quer a
// assinatura. Cada deus vencido virou uma máscara de porcelana que ainda sabe lutar: ele a põe no rosto e VIRA o dono, com o
// golpe de verdade. Aristocrata de casaca carmesim, gola altíssima, luvas brancas com unhas de prata, bengala de osso nas
// costas e um diadema feito de molduras quebradas. Ficha: docs/3dmatrix/ficha-roux.md.
// A mecânica (a COLEÇÃO) está em src/moves/roux.js; a casaca e o corpo em draw-roux*.js; as máscaras 3D em src/fx/roux-extra.js.
// O cadastro em CHAR_DEFS é a última linha de src/moves/roux-extra.js.
'use strict';

const RUX_LEG_MAX = 88, RUX_ARM_MAX = 64;
// pé com y perto de 0 fica no chão e o quadril desce até alcançar; o resto só é trazido para o alcance do osso
function ruxFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || Math.abs(q[f][1]) > 2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, RUX_LEG_MAX * RUX_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.sqrt(dx * dx + dy * dy);
      if (d > RUX_LEG_MAX) q[f] = [q.hip[0] + dx / d * RUX_LEG_MAX, q.hip[1] + dy / d * RUX_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.sqrt(q[h][0] * q[h][0] + q[h][1] * q[h][1]);
    if (d > RUX_ARM_MAX) q[h] = [q[h][0] / d * RUX_ARM_MAX, q[h][1] / d * RUX_ARM_MAX];
  }
  return q;
}
// toda pose declara as mãos (aux: 0 mão mole de nobre, 1 garra de prata, 2 a bengala na mão da frente, 3 pinça ou palma),
// o giro e o brilho dos olhos
function ruxPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = ruxFit(Object.assign({ aux: 0, rot: 0, glow: 0 }, lib[k]));
  return out;
}

const RUX_DEF = {
  id: 'roux',
  name: 'Roux, o Colecionador de Deuses',
  short: 'ROUX',
  glyph: '奪',
  engine: 5,
  desc: 'Rouba o último especial do rival e o guarda numa máscara. Ao vesti-la, vira o dono e usa o golpe verdadeiro. Duas máscaras se fundem num ataque só; com três, ele abre o Panteão.',
  stats: {
    hp: 1000, walkF: 262, walkB: 225, run: 625,
    dashV: 960, dashF: 14, dashInv: [2, 7], bdashV: 880, bdashF: 16, bdashInv: [1, 8],
    jumpV: 1400, jump2V: 1140, jumpX: 320, airAccel: 2200, airMax: 335, jumpPre: 4,
    gravity: 3500, fallMax: 1650, maxJumps: 2, weight: 0.96,
    airDashes: 1, airDashV: 820, airDashF: 14, wallJumpX: 610,
  },
  rig: { scale: 1.03, lw: 15, tw: 24, hr: 20 },
  look: {
    accent: '#B3122E', ghost: '#ffd9df', tint: '#B3122E', glowRGB: '255,70,96',
    smear: 0.6, smearRGB: '214,24,56',
    rux: {
      red: '#B3122E', redDeep: '#6d0a1d', redHi: '#ea4a62', lining: '#23131d', liningHi: '#4a2a3a', gold: '#D9B25A', goldDeep: '#8a6526', goldHi: '#fff0b8',
      ink: '#130a10', skin: '#efe6e2', skinDeep: '#bcaab0', skinHi: '#ffffff', lip: '#8f1b33', eye: '#ff2f4e', hair: '#2a0d18', hairHi: '#6b2a40', streak: '#f3eef0',
      glove: '#f6f3ee', gloveDeep: '#b9b2ae', silver: '#dfe7f0', silverDeep: '#8792a3', bone: '#e9dcc0', boneDeep: '#a8916a', pants: '#2b2630', pantsHi: '#4a4452', boot: '#1a131a', bootHi: '#5a4a5c',
      lace: '#fbf6ee',
    },
    cloth: [],
  },
  poses: ruxPoses({
    // parado: de lado, queixo erguido, uma mão mole à frente como quem avalia uma peça, a outra atrás das costas
    ready: { hip: [-5, -90], ln: -3, hd: -4, hF: [32, 14], hB: [-18, 32], fF: [20, 0], fB: [-20, 0], aux: 0 },
    guard: { hip: [-10, -84], ln: -4, hd: 6, hF: [22, -24], hB: [24, -4], fF: [20, 0], fB: [-26, 0], aux: 1 },
    run: { hip: [14, -86], ln: 32, hd: -18, hF: [30, 16], hB: [-34, 18], fF: [-22, -18], fB: [-44, -26], aux: 0 },
    ruxAlert: { hip: [-8, -84], ln: 10, hd: -6, hF: [34, 2], hB: [10, 26], fF: [24, 0], fB: [-24, 0], aux: 1 },
    ruxGuard: { hip: [-12, -84], ln: -6, hd: 8, hF: [20, -28], hB: [22, -8], fF: [20, 0], fB: [-26, 0], aux: 1 },
    ruxWalkA: { hip: [2, -90], ln: 4, hd: -6, hF: [30, 18], hB: [-20, 30], fF: [26, 0], fB: [-26, -4], aux: 0 },
    ruxWalkB: { hip: [2, -93], ln: 5, hd: -6, hF: [26, 22], hB: [-16, 32], fF: [2, 0], fB: [0, -14], aux: 0 },
    ruxWalkC: { hip: [2, -90], ln: 4, hd: -6, hF: [32, 14], hB: [-22, 28], fF: [-26, -4], fB: [26, 0], aux: 0 },
    ruxWalkD: { hip: [2, -93], ln: 5, hd: -6, hF: [28, 20], hB: [-18, 32], fF: [0, -14], fB: [2, 0], aux: 0 },
    ruxCrouch: { hip: [-4, -58], ln: 26, hd: -10, hF: [26, 24], hB: [-20, 24], fF: [18, 0], fB: [-22, 0], aux: 0 },
    ruxRise: { hip: [0, -96], ln: 4, hd: -16, hF: [20, 40], hB: [-26, 36], fF: [8, -14], fB: [-16, -8], aux: 0 },
    ruxApex: { hip: [0, -94], ln: 10, hd: -2, hF: [42, 6], hB: [-40, 2], fF: [20, -44], fB: [-12, -30], aux: 0 },
    ruxFall: { hip: [0, -94], ln: 4, hd: 12, hF: [44, -12], hB: [-44, -18], fF: [14, -20], fB: [-16, -30], aux: 0 },
    ruxLand: { hip: [0, -56], ln: 24, hd: -4, hF: [36, 20], hB: [-30, 12], fF: [22, 0], fB: [-20, 0], aux: 0 },
    ruxBrake: { hip: [-18, -78], ln: -18, hd: 10, hF: [36, -8], hB: [-30, 10], fF: [28, 0], fB: [-14, 0], aux: 0 },
    ruxDash: { hip: [18, -76], ln: 42, hd: -24, hF: [36, 18], hB: [-44, 8], fF: [-30, -14], fB: [-54, -20], aux: 1 },
    ruxHop: { hip: [-14, -94], ln: -18, hd: 8, hF: [36, -4], hB: [-26, 12], fF: [24, -26], fB: [-2, -14], aux: 0 },
    ruxWall: { hip: [-12, -90], ln: -6, hd: 12, hF: [28, 6], hB: [-34, -22], fF: [8, -26], fB: [-24, -10], aux: 1 },
    ruxHitHi: { hip: [-12, -86], ln: -28, hd: -26, hF: [36, 4], hB: [-34, -6], fF: [24, 0], fB: [-18, 0] },
    ruxHitMid: { hip: [-18, -78], ln: 38, hd: 18, hF: [28, 32], hB: [4, 36], fF: [18, 0], fB: [-26, 0] },
    ruxHitLow: { hip: [-6, -66], ln: 30, hd: -8, hF: [38, 14], hB: [-28, 14], fF: [-24, -10], fB: [-34, 0] },
    // cenas
    ruxSit: { hip: [-6, -62], ln: -14, hd: -4, hF: [34, 10], hB: [-24, 20], fF: [44, -26], fB: [16, 0], aux: 0 },
    ruxYawn: { hip: [-6, -90], ln: -8, hd: -14, hF: [16, -26], hB: [-18, 32], fF: [20, 0], fB: [-20, 0], aux: 0 },
    ruxNails: { hip: [-6, -90], ln: 0, hd: 14, hF: [30, -12], hB: [-18, 32], fF: [20, 0], fB: [-20, 0], aux: 1 },
    ruxLens: { hip: [-4, -89], ln: 8, hd: 2, hF: [22, -30], hB: [-16, 30], fF: [22, 0], fB: [-20, 0], aux: 3 },
    ruxClapA: { hip: [-6, -90], ln: -4, hd: -4, hF: [36, -14], hB: [14, -8], fF: [18, 0], fB: [-20, 0], aux: 3 },
    ruxClapB: { hip: [-6, -89], ln: -2, hd: -2, hF: [28, -8], hB: [26, -8], fF: [18, 0], fB: [-20, 0], aux: 3 },
    ruxMaskOn: { hip: [-6, -90], ln: -6, hd: -10, hF: [18, -34], hB: [-20, 28], fF: [20, 0], fB: [-20, 0], aux: 3, glow: 0.8 },
    ruxArms: { hip: [-4, -91], ln: -8, hd: -12, hF: [48, -32], hB: [-48, -30], fF: [22, 0], fB: [-22, 0], aux: 0, glow: 0.6 },
    ruxBow: { hip: [-10, -80], ln: 46, hd: 10, hF: [30, 28], hB: [-34, 14], fF: [30, 0], fB: [-18, 0], aux: 0 },
    ruxSulk: { hip: [-8, -82], ln: 14, hd: 26, hF: [12, 40], hB: [-12, 40], fF: [16, 0], fB: [-18, 0], aux: 0 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'ruxCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'ruxCrouch'], [4, 'ruxRise', 'o'], [20, 'ruxApex', 'sine'], [28, 'ruxFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'ruxCrouch'], [4, { p: 'ruxRise', ln: -14 }, 'o'], [20, { p: 'ruxApex', ln: -8 }, 'sine'], [28, 'ruxFall', 'sine']], blend: 1 },
    // segundo salto: meia pirueta, a casaca abre como flor
    jump2: { k: [[0, { p: 'ruxRise', hF: [10, 34], hB: [-10, 34] }], [5, { p: 'ruxApex', ln: 22, rot: 200, fF: [10, -52], fB: [-8, -46] }, 'o'], [13, { p: 'ruxApex', rot: 360 }, 'sine'], [14, { p: 'ruxApex', rot: 0 }], [24, 'ruxFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'ruxFall'], [14, { p: 'ruxFall', hF: [50, -20], hB: [-50, -26] }, 'sine']], blend: 5 },
    land: { k: [[0, { p: 'ruxLand', sq: 0.93 }], [3, { p: 'ruxLand', sq: 1 }, 'o'], [11, 'ready', 'sine']], blend: 1 },
    walk: { k: [[0, 'ruxWalkA'], [8, 'ruxWalkB', 'sine'], [16, 'ruxWalkC', 'sine'], [24, 'ruxWalkD', 'sine'], [32, 'ruxWalkA', 'sine']], loop: true, len: 32, blend: 5 },
    dash: { k: [[0, 'ready'], [3, { p: 'ruxDash', gh: 0.7 }, 'o'], [9, { p: 'ruxDash', gh: 0.5 }], [14, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'ruxHop', gh: 0.4 }, 'o'], [11, { p: 'ruxHop', gh: 0.2 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'ruxDash', gh: 0.6, fF: [-30, -34], fB: [-50, -30] }], [14, { p: 'ruxFall', gh: 0 }, 'sine']], blend: 2 },
    airdashB: { k: [[0, { p: 'ruxHop', gh: 0.6 }], [14, { p: 'ruxFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'ruxWall', sq: 0.95 }], [4, { p: 'ruxWall', sq: 1 }, 'o'], [30, { p: 'ruxWall', hd: 16 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'ruxWall'], [2, { p: 'ruxDash', ln: 26, fF: [-30, -24], fB: [-46, -20] }, 'snap'], [9, 'ruxApex', 'o'], [18, 'ruxFall', 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'ruxBrake', sq: 0.96 }], [5, { p: 'ruxBrake', hip: [-20, -74], sq: 1 }, 'o'], [10, 'ruxAlert', 'sine'], [15, 'ready', 'sine']], blend: 2 },
    // gestos: examina as unhas; mede o rival por uma moldurinha dos dedos; boceja com a mão na boca
    'fid.ruxNails': { k: [[0, 'ready'], [10, 'ruxNails', 'o'], [22, { p: 'ruxNails', hF: [33, -14], hd: 10 }, 'sine'], [30, { p: 'ruxNails', hF: [28, -10], hd: 16 }, 'snap'], [48, 'ready', 'sine']], blend: 3 },
    'fid.ruxLens': { k: [[0, 'ready'], [10, 'ruxLens', 'o'], [26, { p: 'ruxLens', hip: [4, -88], ln: 14 }, 'sine'], [36, { p: 'ruxLens', ln: 2, hd: -8 }, 'snap'], [52, 'ready', 'sine']], blend: 3 },
    'fid.ruxYawn': { k: [[0, 'ready'], [14, 'ruxYawn', 'o'], [34, { p: 'ruxYawn', hd: -20, ln: -12 }, 'sine'], [44, { p: 'ruxYawn', hF: [24, -10], hd: 0 }, 'sine'], [58, 'ready', 'sine']], blend: 4 },
    hitHigh: { k: [[0, { p: 'ruxHitHi', hd: -14 }], [3, 'ruxHitHi', 'o'], [9, { p: 'ruxHitHi', hd: -20 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'ruxHitMid', ln: 22 }], [3, 'ruxHitMid', 'o'], [9, { p: 'ruxHitMid', hd: 14 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'ruxHitLow'], [3, { p: 'ruxHitLow', hip: [-8, -60], ln: 36 }, 'o'], [9, 'ruxHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: sentado numa moldura que ninguém vê, examina a máscara da casa, levanta-se e abre os braços para a plateia
    intro: {
      k: [[0, 'ruxSit'], [30, { p: 'ruxSit', hF: [28, -6], hd: 6, aux: 1 }, 'sine'], [52, { p: 'ruxSit', hF: [38, -14], hd: -6 }, 'sine'], [66, { p: 'ruxCrouch', hip: [0, -70] }, 'i2'], [78, 'ruxLens', 'o'], [92, { p: 'ruxLens', ln: 14 }, 'sine'],
        [104, 'ruxArms', 'back'], [126, { p: 'ruxArms', hd: -16 }, 'sine'], [142, 'ready', 'sine']],
      blend: 1,
    },
    // vitória: aplaude três vezes, devagar, e põe a máscara nova contra a luz
    victory: {
      k: [[0, 'ready'], [12, 'ruxClapA', 'o'], [18, 'ruxClapB', 'snap'], [28, 'ruxClapA', 'o'], [34, 'ruxClapB', 'snap'], [46, 'ruxClapA', 'o'], [52, 'ruxClapB', 'snap'], [68, { p: 'ruxMaskOn', hF: [40, -36], hd: -14 }, 'back'],
        [100, { p: 'ruxMaskOn', hF: [42, -40], hd: -18 }, 'sine'], [120, { p: 'ruxNails', hF: [36, -18], glow: 0.6 }, 'sine']],
      blend: 3,
    },
    timeLose: { k: [[0, 'ready'], [20, 'ruxYawn', 'o'], [44, 'ruxSulk', 'sine'], [70, { p: 'ruxSulk', hd: 32 }, 'sine']], blend: 4 },
  },
};

// parado: peso de um pé para o outro, a mão da frente gira o pulso devagar, o queixo sobe
RUX_DEF.look.idleFn = (out, t) => {
  const a = Math.sin(t * 1.5), b = Math.sin(t * 1.5 - 0.8);
  out[PX['hip.0']] += a * 1.8; out[PX['hip.1']] += Math.sin(t * 3) * 0.9;
  out[PX['hF.0']] += b * 3; out[PX['hF.1']] += Math.sin(t * 2.2) * 3.4;
  out[PX['hB.1']] += b * 1.2;
  out[PX.hd] += Math.sin(t * 0.8) * 2.2; out[PX.ln] += a * 0.9;
};
