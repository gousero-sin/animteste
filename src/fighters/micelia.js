// Micélia, a Rainha do Micélio (MOTOR 5.0, MoveGo) · leva "Fenômenos". Embaixo do bambuzal existe um corpo só, com muitos
// quilômetros de fios; ele aprendeu a ficar de pé para ver quem pisava nele. Fala baixo, anda sem pressa e trata cada
// luta como uma estação do ano. Chapéu largo e inclinado com lamelas que respiram por baixo, véu de rede da aba ao
// quadril, vestido de camadas de orelha-de-pau subindo em degraus por um lado só, pés descalços com raízes finas.
// Ficha: docs/fenomenos/ficha-micelia.md.
// A mecânica (A COLÔNIA, Gray-Scott 1D no chão) e a base dos golpes estão em src/moves/micelia.js; o gerente e o cadastro
// em CHAR_DEFS em moves/micelia-extra.js; desenho em draw-micelia*.js; movimento em draw-micelia-motion.js; HUD em
// draw-micelia-extra.js; efeitos em src/fx/micelia*.js; sons em audio/sfx-micelia.js.
'use strict';

// limites de membro: perna (coxa + canela da pose) e braço (alcance a partir do ombro)
const MCL_LEG_MAX = 88, MCL_ARM_MAX = 64;
// altura mínima do joelho e da mão sobre o chão e tamanho da coxa e da canela (rig base): osso enterrado na pose vira
// contato no corpo físico, e o solver cospe o corpo inteiro para cima
const MCL_CLEAR = 9, MCL_BONE = 46, MCL_FLOOR_FOOT = -12, MCL_KNEEL_UP = 24;
function mclKneeY(q, f) { return ik(q.hip[0], q.hip[1], q[f][0], q[f][1], MCL_BONE, MCL_BONE, f === 'fF' ? (q.kF || -1) : (q.kB || -1))[1]; }
// joelho enterrado: primeiro o pé se afasta do quadril (a passada abre), depois o quadril sobe
function mclKneel(q) {
  const far = f => Math.hypot(q[f][0] - q.hip[0], q[f][1] - q.hip[1]) - MCL_LEG_MAX;
  const feet = ['fF', 'fB'].filter(f => q[f] && q[f][1] >= MCL_FLOOR_FOOT);
  for (let i = 0; i < MCL_KNEEL_UP; i++) {
    for (const f of feet) {
      const side = q[f][0] < q.hip[0] ? -1 : 1;
      while (mclKneeY(q, f) > -MCL_CLEAR && far(f) < -1) q[f] = [q[f][0] + side, q[f][1]];
      while (far(f) > 0) q[f] = [q[f][0] - side, q[f][1]];
    }
    if (feet.every(f => mclKneeY(q, f) <= -MCL_CLEAR)) return;
    q.hip = [q.hip[0], q.hip[1] - 1];
  }
}
// o pé com y perto de 0 está plantado: o quadril desce até a perna alcançar; os outros só voltam para dentro do alcance
function mclFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || Math.abs(q[f][1]) > 2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, MCL_LEG_MAX * MCL_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > MCL_LEG_MAX) q[f] = [q.hip[0] + dx / d * MCL_LEG_MAX, q.hip[1] + dy / d * MCL_LEG_MAX];
    }
    mclKneel(q);
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > MCL_ARM_MAX) q[h] = [q[h][0] / d * MCL_ARM_MAX, q[h][1] / d * MCL_ARM_MAX];
  }
  return q;
}
// toda pose declara as lamelas (aux: 0 fechadas, 1 abertas), o chapéu na mão (nk: 0 na cabeça, 1 solto girando), a aba
// (pl: inclinação extra, positiva para a frente), o giro e o brilho: nenhum canal vaza de uma pose para a seguinte
function mclPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = mclFit(Object.assign({ aux: 0.25, nk: 0, pl: 0, rot: 0, glow: 0 }, lib[k]));
  return out;
}

const MCL_DEF = {
  id: 'micelia',
  name: 'Micélia, a Rainha do Micélio',
  short: 'MICÉLIA',
  glyph: '菌',
  engine: 5,
  desc: 'Planta fungos que crescem sozinhos pelo chão, se dividem e se espalham. O Estouro consome o foco inteiro: quanto mais células, mais dano. O rival poda pousando, varrendo baixo ou com fogo.',
  stats: {
    hp: 980, walkF: 215, walkB: 185, run: 490,
    dashV: 800, dashF: 17, dashInv: [2, 8], bdashV: 800, bdashF: 18, bdashInv: [1, 9],
    jumpV: 1280, jump2V: 1060, jumpX: 280, airAccel: 1900, airMax: 300, jumpPre: 4,
    gravity: 3500, fallMax: 1500, maxJumps: 2, weight: 1.0,
    airDashes: 0, airDashV: 700, airDashF: 14, wallJumpX: 560,
  },
  // traço fino: o boneco-base do motor fica por baixo do desenho próprio e não pode vazar sob o calcanhar
  rig: { scale: 1.04, lw: 7, tw: 14, hr: 20 },
  look: {
    accent: '#E58A74', ghost: '#f6d9c6', tint: '#E58A74', glowRGB: '191,232,197',
    smear: 0.8, smearRGB: '241,228,203',
    mcl: {
      ivory: '#F1E4CB', ivoryHi: '#fff8e8', ivoryDeep: '#cdb692', ivoryShade: '#a78d6e',
      wine: '#5A2430', wineHi: '#8a3f4a', wineDeep: '#371420', coral: '#E58A74', coralHi: '#ffb9a2', coralDeep: '#a9503f',
      ink: '#1B0F14', spore: '#BFE8C5', sporeHi: '#ecffe9', sporeDeep: '#7fb590',
      skin: '#e9d3bd', skinHi: '#fbeedd', skinDeep: '#b8937f', hair: '#4a2a30', hairHi: '#7d4b4c',
      gill: '#d9a48c', gillDeep: '#7d3e3c', net: '#fdf3df', root: '#c9ab88', rootDeep: '#7d5f4a',
    },
    cloth: [],
  },
  poses: mclPoses({
    // guarda de rainha: ereta, o peso atrás, a palma da frente virada para o chão como quem acalma a terra
    ready: { hip: [-4, -80], ln: 1, hd: -2, hF: [38, 16], hB: [-20, 30], fF: [26, 0], fB: [-28, 0] },
    guard: { hip: [-8, -76], ln: -4, hd: 6, hF: [24, -24], hB: [20, -8], fF: [28, 0], fB: [-36, 0], pl: 0.5 },
    run: { hip: [10, -76], ln: 20, hd: -8, hF: [24, 22], hB: [-30, 18], fF: [34, 0], fB: [-34, -12] },
    mclAlert: { hip: [-6, -76], ln: 5, hd: -4, hF: [40, 4], hB: [-6, 18], fF: [30, 0], fB: [-36, 0] },
    mclGuard: { hip: [-10, -74], ln: -6, hd: 8, hF: [22, -28], hB: [20, -12], fF: [28, 0], fB: [-38, 0], pl: 0.7 },
    // ---- locomoção ----
    mclCrouch: { hip: [-2, -54], ln: 16, hd: -4, hF: [34, 22], hB: [-22, 28], fF: [32, 0], fB: [-32, 0] },
    // sobe como estipe que cresce (braços colados, corpo reto), abre o chapéu no ápice e desce de guarda-chuva
    mclRise: { hip: [0, -98], ln: -4, hd: -10, hF: [14, 34], hB: [-14, 36], fF: [6, -14], fB: [-10, 0], aux: 0 },
    mclApex: { hip: [0, -94], ln: 4, hd: 4, hF: [48, 2], hB: [-46, 6], fF: [18, -34], fB: [-18, -26], aux: 1 },
    mclFall: { hip: [0, -92], ln: 0, hd: 8, hF: [40, -30], hB: [-38, -28], fF: [14, -8], fB: [-16, -14], aux: 1 },
    mclLand: { hip: [0, -58], ln: 16, hd: 2, hF: [40, 26], hB: [-34, 28], fF: [34, 0], fB: [-34, 0] },
    mclBrake: { hip: [-14, -68], ln: -10, hd: 6, hF: [36, 10], hB: [-34, 8], fF: [44, 0], fB: [-26, 0] },
    mclGlide: { hip: [10, -70], ln: 22, hd: -12, hF: [16, 32], hB: [-34, 20], fF: [38, 0], fB: [-46, -8] },
    mclHop: { hip: [-12, -84], ln: -10, hd: 8, hF: [36, 4], hB: [-20, 22], fF: [20, -18], fB: [-24, -24], pl: 0.4 },
    mclWall: { hip: [-14, -78], ln: -4, hd: 6, hF: [28, 10], hB: [-32, -20], fF: [12, -32], fB: [-32, -8] },
    mclWallKick: { hip: [8, -86], ln: 26, hd: -10, hF: [-14, 26], hB: [-36, 14], fF: [14, -40], fB: [-42, -10] },
    // ---- apanhando: dobra como haste, o chapéu cai para o lado do golpe ----
    mclHitHi: { hip: [-10, -80], ln: -20, hd: -24, hF: [26, 22], hB: [-32, 12], fF: [28, 0], fB: [-36, 0], pl: -1 },
    mclHitMid: { hip: [-12, -70], ln: 30, hd: 16, hF: [16, 38], hB: [-4, 36], fF: [26, 0], fB: [-38, 0], pl: 1 },
    mclHitLow: { hip: [-6, -60], ln: 24, hd: -6, hF: [36, 20], hB: [-28, 16], fF: [14, -10], fB: [-38, 0], pl: 0.4 },
    // ---- cenas ----
    // brota do chão: encolhida sob o chapéu fechado, a haste estica, as lamelas abrem
    mclBud: { hip: [0, -22], ln: 50, hd: 40, hF: [10, 30], hB: [-4, 32], fF: [16, 0], fB: [-14, 0], aux: 0, pl: 1 },
    mclSprout: { hip: [0, -58], ln: 14, hd: 20, hF: [10, 40], hB: [-8, 40], fF: [16, 0], fB: [-16, 0], aux: 0.1, pl: 0.7 },
    mclOpen: { hip: [0, -84], ln: -6, hd: -14, hF: [46, 6], hB: [-44, 8], fF: [16, 0], fB: [-18, 0], aux: 1, pl: -0.6 },
    mclBow: { hip: [-2, -80], ln: 12, hd: 12, hF: [20, 30], hB: [14, 34], fF: [18, 0], fB: [-20, 0], pl: 0.6 },
    // vitória: senta no cogumelo que cresceu para ela e sopra um esporo da palma
    mclSit: { hip: [-6, -52], ln: 2, hd: 0, hF: [28, 34], hB: [-20, 36], fF: [36, 0], fB: [18, 0], aux: 0.6 },
    mclBlow: { hip: [-6, -52], ln: 6, hd: -6, hF: [32, -20], hB: [-18, 36], fF: [36, 0], fB: [18, 0], aux: 1 },
    mclKneel: { hip: [0, -36], ln: 34, hd: 24, hF: [22, 36], hB: [8, 38], fF: [28, 0], fB: [-28, -6], aux: 0, pl: 1 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'mclCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'mclCrouch'], [4, 'mclRise', 'o'], [20, 'mclApex', 'sine'], [27, 'mclFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'mclCrouch'], [4, { p: 'mclRise', ln: -10 }, 'o'], [20, { p: 'mclApex', ln: -6 }, 'sine'], [27, 'mclFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'mclFall'], [14, { p: 'mclFall', hF: [44, -36], hB: [-42, -34] }, 'sine'], [28, 'mclFall', 'sine']], blend: 5 },
    land: { k: [[0, { p: 'mclLand', sq: 0.92 }], [3, { p: 'mclLand', sq: 1 }, 'o'], [9, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [4, { p: 'mclGlide', gh: 0.6 }, 'o'], [12, { p: 'mclGlide', gh: 0.4 }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [4, { p: 'mclHop', gh: 0.4 }, 'o'], [12, { p: 'mclHop', gh: 0.2 }], [18, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'mclFall', gh: 0.6 }], [14, { p: 'mclFall', gh: 0 }, 'sine']], blend: 2 },
    airdashB: { k: [[0, { p: 'mclHop', gh: 0.6 }], [14, { p: 'mclFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'mclWall', sq: 0.95 }], [4, { p: 'mclWall', sq: 1 }, 'o'], [30, { p: 'mclWall', hd: 10 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'mclWall'], [2, 'mclWallKick', 'snap'], [8, { p: 'mclFall', ln: 12 }, 'o'], [18, 'mclFall', 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'mclBrake', sq: 0.96 }], [5, { p: 'mclBrake', hip: [-16, -64], sq: 1 }, 'o'], [10, 'mclAlert', 'sine'], [15, 'ready', 'sine']], blend: 2 },
    // gestos soltos: escuta a terra (a palma desce e ela inclina o chapéu); solta um esporo da ponta do dedo; ajeita a aba
    'fid.mclListen': {
      k: [[0, 'ready'], [12, { p: 'ready', hip: [-2, -70], ln: 14, hd: 14, hF: [38, 36], pl: 0.7 }, 'sine'], [30, { p: 'ready', hip: [-2, -69], ln: 15, hd: 16, hF: [36, 38], pl: 0.8 }, 'sine'], [46, 'ready', 'sine']],
      blend: 3,
    },
    'fid.mclSpore': {
      k: [[0, 'ready'], [10, { p: 'ready', hF: [34, -26], hd: -8 }, 'o'], [22, { p: 'ready', hF: [38, -34], hd: -14, aux: 0.9 }, 'sine'], [40, 'ready', 'sine']],
      blend: 3,
    },
    'fid.mclBrim': {
      k: [[0, 'ready'], [9, { p: 'ready', hF: [30, -44], hd: 4 }, 'o'], [16, { p: 'ready', hF: [34, -46], hd: 8, pl: 0.8 }, 'sine'], [26, { p: 'ready', hF: [30, -42], pl: 0.3 }, 'sine'], [40, 'ready', 'sine']],
      blend: 3,
    },
    hitHigh: { k: [[0, { p: 'mclHitHi', hd: -12 }], [3, 'mclHitHi', 'o'], [9, { p: 'mclHitHi', hd: -16 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'mclHitMid', ln: 18 }], [3, 'mclHitMid', 'o'], [9, { p: 'mclHitMid', hd: 10 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'mclHitLow'], [3, { p: 'mclHitLow', hip: [-8, -54], ln: 30 }, 'o'], [9, 'mclHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    intro: {
      k: [
        [0, { p: 'mclBud', sq: 0.7 }], [26, { p: 'mclBud', sq: 0.95 }, 'sine'], [58, { p: 'mclSprout', sq: 1.06 }, 'sine'], [82, { p: 'mclOpen', sq: 1 }, 'o'],
        [100, { p: 'mclOpen', hd: -8 }, 'sine'], [120, 'mclBow', 'sine'], [142, 'ready', 'sine'],
      ],
      blend: 1,
    },
    victory: {
      k: [[0, 'ready'], [16, { p: 'mclCrouch', hd: 8 }, 'sine'], [34, 'mclSit', 'sine'], [54, 'mclSit'], [70, 'mclBlow', 'sine'], [96, { p: 'mclBlow', hd: -12 }, 'sine'], [130, { p: 'mclBlow', hd: -4 }, 'sine']],
      blend: 3,
    },
    timeLose: { k: [[0, 'ready'], [28, { p: 'mclKneel', hd: 28 }, 'sine']], blend: 4 },
  },
};

// parada: respira devagar (a haste sobe e desce, as lamelas abrem na inspiração); a palma acalma a terra
MCL_DEF.look.idleFn = (out, t) => {
  const b = Math.sin(t * 1.25);
  out[PX['hip.1']] -= b * 1.5 + 0.6;
  out[PX.ln] += Math.sin(t * 0.62) * 1.4;
  out[PX.hd] -= Math.sin(t * 0.62 - 0.7) * 2.2;
  out[PX.aux] = clamp(out[PX.aux] + b * 0.3, 0, 1);
  out[PX['hF.1']] += Math.sin(t * 1.25 + 0.9) * 2.4;
  out[PX['hF.0']] += Math.sin(t * 0.62 + 1.4) * 1.6;
  out[PX['hB.1']] += Math.sin(t * 1.25 + 0.3) * 1.4;
};
