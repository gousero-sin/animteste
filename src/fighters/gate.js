// Arcanos — Mestre dos Portais, o Porteiro do Avesso (MOTOR 4.5, versão final). Alto e magro, ereto como porteiro de
// hotel antigo: quepe alto de pala dura, jaqueta de libré curta (até a cintura) de gola alta e duas fileiras de botões
// de latão, fraque de duas caudas longas até a panturrilha, luvas brancas, calça reta e botinas. Rosto: máscara oval
// preta com uma fechadura recortada por onde sai luz. A Chave-Mestra (arma `spear` curta: `tip` é o palhetão, `butt` o
// anel, `mid` a haste) fica no ombro na guarda, como o bastão da libré.
// Mecânica (moves/gate.js): PORTAS DO AVESSO E MOMENTO — ele destranca portas no chão (alçapão), na parede, no teto
// (escotilha) e de pé; quem cai ou voa por uma porta sai pela outra com a mesma velocidade, girada. Cada travessia do
// rival vira Momento, e a Rebatida cobra o Momento em dano.
// Desenho em draw-gate.js e draw-gate-rig.js; perfil de movimento em draw-gate-motion.js; portas, efeitos e supremo em
// fx/gate*.js; sons em audio/sfx-gate.js. O cadastro em CHAR_DEFS acontece no fim de moves/gate-combos.js.
'use strict';

// limites de membro: pernas longas de porteiro, braço que nunca estica além do osso
const PRT_LEG_MAX = 88, PRT_ARM_MAX = 63;
function prtFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, PRT_LEG_MAX * PRT_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > PRT_LEG_MAX) q[f] = [q.hip[0] + dx / d * PRT_LEG_MAX, q.hip[1] + dy / d * PRT_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > PRT_ARM_MAX) q[h] = [q[h][0] / d * PRT_ARM_MAX, q[h][1] / d * PRT_ARM_MAX];
  }
  return q;
}
// toda pose declara a chave inteira (sa, sg, sb, sbw, visível), o brilho, o giro, o leque do fraque (aux) e o rastro:
// senão o ajuste de uma chave vaza para as seguintes
function prtPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = prtFit(Object.assign({ spear: 1, sa: -118, sg: 26, sb: 12, sbw: 0, glow: 0, rot: 0, aux: 0, vis: 1, turn: 0, gh: 0 }, lib[k]));
  return out;
}

const PRT_DEF = {
  id: 'gate',
  name: 'Mestre dos Portais',
  short: 'PORTAIS',
  glyph: '扉',
  engine: 4.5,
  desc: 'Destranca portas no chão, na parede, no teto e de pé. Quem cai ou voa por uma porta sai pela outra com a mesma velocidade; cada travessia do rival vira Momento, e a Rebatida cobra o Momento em dano.',
  stats: {
    hp: 960, walkF: 250, walkB: 215, run: 600,
    dashV: 980, dashF: 15, dashInv: [2, 8], bdashV: 880, bdashF: 16, bdashInv: [1, 9],
    jumpV: 1260, jump2V: 1000, jumpX: 320, airAccel: 2300, airMax: 350, jumpPre: 3,
    gravity: 3350, fallMax: 1580, maxJumps: 2, weight: 1.0,
    airDashes: 1, airDashV: 940, airDashF: 14, wallJumpX: 610,
  },
  rig: { scale: 1.06, lw: 12, tw: 14, hr: 19, weapon: 'spear', spearLen: 126, staffMass: 0.7 },
  look: {
    accent: '#ffb347', ghost: '#f1cf7a', tint: '#ffb347', glowRGB: '255,224,138',
    smear: 1, smearRGB: '255,179,71', pumpArms: false,
    prt: {
      ink: '#0d0f16', slate: '#1d2233', slateLo: '#10131d', slateHi: '#2f3650', brass: '#c99a3e', brassHi: '#f1cf7a', brassLo: '#7a5a1e',
      glove: '#efe6d2', gloveLo: '#c9bea6', day: '#ffe08a', night: '#9d8cff', amber: '#ffb347', wood: '#3a2a22', woodHi: '#5c4636',
      iron: '#2a2c33', ironHi: '#6d7280', ironLo: '#15161b', mask: '#0b0c11', trouser: '#171a26', boot: '#0f1016',
    },
    skin: { base: '#c99f82', shade: '#9a7258', line: '#0d0f16' },
    // a aba curta da libré na cintura (pano). As duas caudas do fraque são correntes próprias (draw-gate-rig.js), presas
    // atrás do quadril para cair por fora das pernas; o desenho de cada peça é do draw-gate.js
    cloth: [
      { type: 'waist', prt: 'flap', cols: 4, rows: 3, w: 46, len: 22, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 40, lift: 0.1, flare: 0.3, grav: 1300, layer: 'back', seed: 53 },
    ],
  },
  poses: prtPoses({
    // ereto, os pés quase juntos, a Chave-Mestra no ombro como o bastão da libré: a mão junto do peito e a haste
    // inclinada para trás, passando atrás da cabeça (nunca por cima da máscara)
    ready: { hip: [-2, -86], ln: 2, hd: -2, hF: [4, 16], hB: [-8, 54], fF: [22, 0], fB: [-22, 0], sa: -132, sg: 26 },
    // guarda: a chave em pé na frente, as duas mãos nela, como uma cancela fechada
    guard: { hip: [-6, -80], ln: 4, hd: 2, hF: [30, -12], hB: [20, 6], fF: [30, 0], fB: [-30, 0], sa: -84, sg: 70, sb: 22, sbw: 1 },
    run: { hip: [10, -80], ln: 18, hd: -8, hF: [20, 22], hB: [-26, 26], fF: [30, 0], fB: [-30, -12], sa: -140, sg: 24 },
    // ---- posturas do perfil 4.5 ----
    prtReady: { hip: [-2, -86], ln: 2, hd: -2, hF: [4, 16], hB: [-8, 54], fF: [22, 0], fB: [-22, 0], sa: -132, sg: 26 },
    // alerta: a chave desce como cancela, na altura da cintura
    prtAlert: { hip: [-4, -80], ln: 8, hd: -4, hF: [34, 2], hB: [12, 14], fF: [30, 0], fB: [-30, 0], sa: 2, sg: 30 },
    prtCrouch: { hip: [0, -56], ln: 20, hd: -6, hF: [24, 22], hB: [-16, 40], fF: [28, 0], fB: [-28, 0], sa: -130, sg: 24 },
    // sobe segurando o quepe; no alto o fraque abre; desce com a chave para baixo como pé-de-cabra
    prtRise: { hip: [0, -96], ln: 2, hd: -8, hF: [20, -6], hB: [8, -50], fF: [16, -30], fB: [-12, -12], sa: -150, sg: 24 },
    prtApex: { hip: [0, -92], ln: 10, hd: 2, hF: [32, -4], hB: [-28, 4], fF: [28, -30], fB: [-30, -24], sa: -96, sg: 30, aux: 1 },
    prtFall: { hip: [0, -92], ln: 6, hd: 6, hF: [26, 26], hB: [-24, 8], fF: [18, -16], fB: [-16, -4], sa: 92, sg: 40 },
    prtTuck: { hip: [0, -88], ln: 22, hd: 8, hF: [22, 16], hB: [10, 22], fF: [24, -46], fB: [2, -38], sa: -60, sg: 40 },
    prtLand: { hip: [2, -56], ln: 24, hd: -4, hF: [34, 26], hB: [-20, 24], fF: [32, 0], fB: [-34, 0], sa: 76, sg: 34 },
    // a freada: crava o palhetão no chão à frente e desliza apoiado nele
    prtBrake: { hip: [-16, -64], ln: -12, hd: 6, hF: [46, 30], hB: [-30, 8], fF: [46, 0], fB: [-26, 0], sa: 66, sg: 30 },
    prtDash: { hip: [16, -70], ln: 32, hd: -12, hF: [34, 12], hB: [-30, 20], fF: [40, 0], fB: [-46, -12], sa: -150, sg: 26 },
    prtHop: { hip: [-12, -86], ln: -12, hd: 4, hF: [24, 6], hB: [-20, 16], fF: [24, -18], fB: [-24, -26], sa: -120, sg: 26 },
    prtAirDash: { hip: [0, -88], ln: 34, hd: -14, hF: [40, 0], hB: [-16, 14], fF: [18, -30], fB: [-42, -20], sa: 0, sg: 30 },
    prtWall: { hip: [-14, -74], ln: -8, hd: 8, hF: [28, 6], hB: [-28, -20], fF: [12, -32], fB: [-34, -8], sa: -96, sg: 40 },
    prtWallKick: { hip: [8, -86], ln: 30, hd: -12, hF: [34, 6], hB: [-34, 4], fF: [18, -44], fB: [-44, -10], sa: -20, sg: 34 },
    // ---- apanhando: o quepe tomba e volta (draw-gate-rig.js); a chave nunca sai da mão ----
    prtHitHi: { hip: [-12, -82], ln: -22, hd: -26, hF: [26, -12], hB: [-26, 14], fF: [26, 0], fB: [-34, 0], sa: -150, sg: 30 },
    prtHitMid: { hip: [-12, -68], ln: 34, hd: 20, hF: [18, 32], hB: [-12, 38], fF: [28, 0], fB: [-36, 0], sa: 40, sg: 40 },
    prtHitLow: { hip: [-8, -60], ln: 28, hd: 10, hF: [30, 30], hB: [-16, 32], fF: [20, -10], fB: [-38, 0], sa: 60, sg: 40 },
    // ---- cenas ----
    prtStand: { hip: [0, -88], ln: 2, hd: -2, hF: [4, 18], hB: [-10, 56], fF: [12, 0], fB: [-12, 0], sa: -132, sg: 26 },
    // o cumprimento de porteiro: a mão de trás toca a pala do quepe
    prtBow: { hip: [0, -86], ln: 16, hd: 14, hF: [6, 20], hB: [10, -44], fF: [12, 0], fB: [-12, 0], sa: -132, sg: 26 },
    // saindo de lado entre as folhas de uma porta (as saídas de porta e a entrada)
    prtEmerge: { hip: [0, -84], ln: 0, hd: -6, hF: [30, -8], hB: [-22, 30], fF: [22, 0], fB: [-32, -6], sa: -90, sg: 40, turn: 0.5 },
    // girando a chave numa fechadura: a chave reta à frente, as duas mãos nela
    prtTurn: { hip: [-2, -84], ln: 6, hd: -4, hF: [40, -18], hB: [32, -14], fF: [24, 0], fB: [-24, 0], sa: 0, sg: 24, sb: 8, sbw: 1 },
    // a Rebatida armada: a chave atrás do ombro, como um taco
    prtBat: { hip: [-6, -78], ln: -6, hd: 2, hF: [-10, -30], hB: [-4, -24], fF: [32, 0], fB: [-32, 0], sa: -160, sg: 24, sb: 8, sbw: 1 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'prtCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'prtCrouch'], [4, 'prtRise', 'o'], [20, 'prtFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'prtCrouch'], [4, { p: 'prtRise', ln: -12 }, 'o'], [20, 'prtFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'prtFall'], [14, { p: 'prtFall', hd: 4, fB: [-20, -2] }, 'sine']], blend: 5 },
    // segundo pulo: meia volta seca de porteiro, o fraque abrindo no alto
    jump2: { k: [[0, { p: 'prtApex', gh: 0.3 }], [5, { p: 'prtTuck', rot: 140 }, 'i2'], [11, { p: 'prtTuck', rot: 300 }, 'o2'], [18, { p: 'prtFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'prtApex', gh: 0.3 }], [5, { p: 'prtTuck', rot: -140 }, 'i2'], [11, { p: 'prtTuck', rot: -300 }, 'o2'], [18, { p: 'prtFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'prtLand', sq: 0.86 }], [4, { p: 'prtLand', sq: 1 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'prtDash', gh: 0.9 }, 'o'], [10, { p: 'prtDash', gh: 0.6 }], [15, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'prtHop', gh: 0.5 }, 'o'], [11, { p: 'prtHop', gh: 0.2 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'prtAirDash', gh: 1 }], [3, { p: 'prtAirDash', gh: 1, aux: 1 }, 'o'], [11, { p: 'prtAirDash', gh: 0.5 }], [15, { p: 'prtFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'prtWall', sq: 0.94 }], [4, { p: 'prtWall', sq: 1 }, 'o'], [30, { p: 'prtWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'prtWall'], [2, 'prtWallKick', 'snap'], [6, { p: 'prtTuck', rot: -140 }, 'o'], [12, { p: 'prtTuck', rot: -330 }], [18, { p: 'prtFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'prtBrake', sq: 0.94 }], [5, { p: 'prtBrake', hip: [-20, -60], sq: 1 }, 'o'], [11, 'prtBrake'], [16, 'ready', 'sine']], blend: 2 },
    // gestos soltos (camada aditiva sobre a guarda): sacudir o molho, espiar por uma fechadura, acertar a pala
    'fid.prtJingle': {
      k: [[0, 'ready'], [6, { p: 'ready', hB: [10, 46] }, 'o'], [9, { p: 'ready', hB: [16, 40], aux: 0.4 }, 'snap'], [12, { p: 'ready', hB: [6, 48] }, 'o'],
        [15, { p: 'ready', hB: [16, 40], aux: 0.4 }, 'snap'], [18, { p: 'ready', hB: [8, 46] }, 'o'], [32, 'ready', 'sine']],
      blend: 3,
    },
    'fid.prtPeek': {
      k: [[0, 'ready'], [10, { p: 'ready', ln: 22, hd: 16, hip: [4, -80] }, 'sine'], [26, { p: 'ready', ln: 24, hd: 20, hip: [6, -78] }, 'sine'],
        [32, { p: 'ready', ln: 24, hd: 8, hip: [6, -78] }, 'snap'], [44, 'ready', 'sine']],
      blend: 3,
    },
    'fid.prtCap': {
      k: [[0, 'ready'], [8, { p: 'ready', hB: [10, -40], hd: 4 }, 'o'], [14, { p: 'ready', hB: [14, -46], hd: -4 }, 'sine'], [18, { p: 'ready', hB: [12, -44], hd: 0 }, 'snap'], [30, 'ready', 'sine']],
      blend: 3,
    },
    hitHigh: { k: [[0, { p: 'prtHitHi', hd: -14 }], [3, { p: 'prtHitHi' }, 'o'], [9, { p: 'prtHitHi', hd: -18 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'prtHitMid', ln: 24 }], [3, 'prtHitMid', 'o'], [9, { p: 'prtHitMid', hd: 14 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'prtHitLow'], [3, { p: 'prtHitLow', hip: [-10, -54], ln: 34 }, 'o'], [9, 'prtHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: uma porta de pé se abre atrás dele (fx), ele sai de lado entre as folhas, endireita o quepe, gira a chave
    // e a leva ao ombro
    intro: {
      k: [
        [0, { p: 'prtEmerge', hip: [-70, -84], vis: 0 }], [8, { p: 'prtEmerge', hip: [-60, -84], vis: 1 }, 'o'], [22, { p: 'prtEmerge', hip: [-10, -84] }, 'sine'],
        [34, { p: 'prtStand', turn: 0 }, 'o'], [46, 'prtBow', 'o'], [64, { p: 'prtBow', hd: 18 }, 'sine'], [76, 'prtStand', 'o'],
        [86, { p: 'prtTurn', aux: 0 }, 'o'], [94, { p: 'prtTurn', aux: 1, glow: 0.6 }, 'snap'], [102, { p: 'prtTurn', aux: 0, glow: 0 }, 'snap'], [118, 'prtReady', 'o'], [132, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: gira a chave numa fechadura invisível (a porta se fecha atrás dele, fx), cumprimenta e endireita o fraque
    victory: {
      k: [[0, 'ready'], [10, 'prtTurn', 'o'], [18, { p: 'prtTurn', aux: 1, glow: 0.8 }, 'snap'], [26, { p: 'prtTurn', aux: 0, glow: 0 }, 'snap'],
        [40, 'prtStand', 'o'], [52, 'prtBow', 'o'], [84, { p: 'prtBow', hd: 18 }, 'sine'], [100, 'prtReady', 'sine']],
      blend: 3,
    },
  },
};

// reações do rival (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // caindo por um alçapão, de novo e de novo: o corpo reto, os braços para cima
  prtDrop: {
    k: [[0, { p: 'flyBack', rot: 0, ln: -8, hd: -14, hF: [20, -56], hB: [-12, -52] }], [6, { p: 'flyBack', rot: 0, ln: 4, hd: -6, hF: [30, -48], hB: [-20, -58] }, 'sine'],
      [12, { p: 'flyBack', rot: 0, ln: -8, hd: -14, hF: [20, -56], hB: [-12, -52] }, 'sine']],
    loop: true, len: 12, blend: 2,
  },
  // girado no lugar pela chave enfiada no peito (Molho de Chaves)
  prtSpun: {
    k: [[0, { p: 'hitFwd', ln: 20, turn: 0 }], [6, { p: 'hitFwd', ln: 26, turn: 1 }, 'l'], [12, { p: 'hitFwd', ln: 20, turn: 2 }, 'l']],
    loop: true, len: 12, blend: 1,
  },
});

// parado: formal e rígido — o tronco não balança; só a respiração curta e o calcanhar que se acerta
PRT_DEF.look.idleFn = (out, t) => {
  out[PX.hd] -= Math.sin(t * 1.6) * 0.8;
  out[PX['hF.1']] += Math.sin(t * 1.6 + 0.6) * 0.8;
  out[PX['hB.0']] += Math.sin(t * 0.8) * 0.6;
};
