// 14. Mestre das Horas — MOTOR 3.0. Feiticeiro relojoeiro de sobretudo azul-noite com engrenagens de
// bronze. A arma é o Ponteiro de Bronze, um ponteiro de relógio mais alto que ele (`rig.weapon:
// 'clockhand'`, arma longa pelos parâmetros sa/sg/sb/sbw/spear), e os cortes seguem as horas do
// mostrador: `sa` −90 é meio-dia, 0 são três horas, 90 são seis horas, 180 são nove horas. Em repouso
// ele segura o ponteiro no alto do cabo (`sg` ~118), apoiado; para cortar, a mão desce para junto do
// contrapeso (`sg` ~58) e o alcance dobra. Atrás das costas gira um mostrador que mostra as recargas e,
// atrás do corpo, fica sempre a silhueta de onde ele estava 1,2 s antes: o Passado Guardado.
// `aux` 1 = o relógio de bolso aberto na mão de trás (entrada e vitória). Desenho em draw-chrono.js.
'use strict';

// toda pose declara o ponteiro (visível, na pegada alta) e dobra um pouco os membros: no 3.0 um membro
// totalmente esticado deixa joelho e cotovelo sem lado definido e ele gira no corpo em cadeia
const CH_LEG_MAX = 88, CH_ARM_MAX = 63;
function chFitLimbs(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, CH_LEG_MAX * CH_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > CH_LEG_MAX) q[f] = [q.hip[0] + dx / d * CH_LEG_MAX, q.hip[1] + dy / d * CH_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > CH_ARM_MAX) q[h] = [q[h][0] / d * CH_ARM_MAX, q[h][1] / d * CH_ARM_MAX];
  }
  return q;
}
function chPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = chFitLimbs(Object.assign({ spear: 1, sa: -84, sg: 118, sb: 24, sbw: 0, aux: 0 }, lib[k]));
  return out;
}

CHAR_DEFS.chrono = {
  id: 'chrono',
  name: 'Mestre das Horas',
  short: 'HORAS',
  glyph: '時',
  engine: 3,
  desc: 'Motor 3.0: feiticeiro relojoeiro de ponteiro de bronze. Volta ao lugar onde esteve, arrasta o oponente pelo passado dele e congela o mundo na Hora Final.',
  stats: {
    hp: 940, walkF: 262, walkB: 226, run: 620,
    dashV: 1000, dashF: 15, dashInv: [2, 9], bdashV: 920, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1330, jump2V: 1060, jumpX: 340, airAccel: 2500, airMax: 360, jumpPre: 4,
    gravity: 3300, fallMax: 1550, maxJumps: 2, weight: 0.95,
    airDashes: 1, airDashV: 980, airDashF: 14, airDashInv: [1, 6], wallJumpX: 620,
  },
  rig: { scale: 1, weapon: 'clockhand', spearLen: 176, staffMass: 0.8, lw: 15, tw: 18, hr: 21 },
  look: {
    accent: '#d0a24a', ghost: '#f2dca6', tint: '#1f2a44', glowRGB: '240,190,100',
    pumpArms: false,
    // rastro largo cor de bronze nos cortes do ponteiro
    smear: 1.2, smearRGB: '242,196,104',
    cloth: [
      // mantelete nos ombros (o sobretudo de Inverness), curto e pesado
      { type: 'cape', cols: 4, rows: 5, w: 54, len: 48, color: '#26345a', edge: '#b8864a', line: 'rgba(0,0,0,0.16)', flare: 0.35, wind: 30, lift: 0.2, back: 4, seed: 41 },
      // a saia do sobretudo: longa e pesada, aberta atrás em duas caudas
      { type: 'waist', cols: 4, rows: 8, w: 52, len: 104, color: '#1f2a44', edge: '#b8864a', line: 'rgba(0,0,0,0.16)', tatter: 0.06, flare: 0.4, wind: 50, lift: 0.3, layer: 'back', seed: 17 },
    ],
    // paleta: tecido, metal, luvas e areia
    coat: '#1f2a44', coatHi: '#33476e', coatLo: '#121a30', trim: '#b8864a', trimHi: '#f0d28f',
    gear: '#a97c3f', gearHi: '#e8c67a', gearLo: '#5e4220', ivory: '#f2e8d2', glove: '#efe6d0',
    sand: '#e6c274', sandHi: '#fff0c0', pants: '#141b30', boot: '#24160e', bootHi: '#5a3a20',
    hair: '#b9bfcc', hairLo: '#6f7688', amber: '#ffb648',
    brass: { hi: '#f6dc98', mid: '#c89a4e', lo: '#6d4a20', line: '#2a1a0c' },
  },
  poses: chPoses({
    // guarda: ereto e calmo, o ponteiro de pé na mão da frente, a outra mão atrás das costas
    ready: { hip: [-2, -84], ln: 2, hd: -2, hF: [38, 8], hB: [-20, 40], fF: [26, 0], fB: [-24, 0], sa: -86, sg: 118 },
    // bloqueio: o ponteiro atravessado à frente, nas duas mãos
    guard: { hip: [-6, -78], ln: -4, hd: 4, hF: [34, -14], fF: [36, 0], fB: [-36, 0], sa: -62, sg: 104, sb: 34, sbw: 1 },
    // correndo: inclinado, o ponteiro levado baixo para trás, como quem carrega uma lança
    run: { hip: [8, -80], ln: 24, hd: -8, hF: [6, 30], hB: [20, -2], fF: [18, 0], fB: [-18, 0], sa: 172, sg: 84 },
    // ---- locomoção ----
    chCrouch: { hip: [-4, -56], ln: 20, hd: 4, hF: [36, 22], hB: [-14, 40], fF: [36, 0], fB: [-34, 0], sa: -86, sg: 100 },
    chRise: { hip: [0, -92], ln: 0, hd: -8, hF: [34, -24], hB: [-26, -2], fF: [20, -30], fB: [-10, -12], sa: -92, sg: 96 },
    chFall: { hip: [0, -92], ln: 4, hd: 4, hF: [38, -6], hB: [-30, 2], fF: [20, -10], fB: [-16, -2], sa: -70, sg: 96 },
    chTuck: { hip: [0, -88], ln: 20, hd: 8, hF: [30, 12], hB: [14, 28], fF: [24, -44], fB: [4, -36], sa: -40, sg: 88 },
    chLand: { hip: [-4, -54], ln: 22, hd: 6, hF: [44, 20], hB: [-22, 34], fF: [38, 0], fB: [-42, 0], sa: 84, sg: 104 },
    // dash: o salto de quadro — o corpo fica quase de pé e desliza, o ponteiro à frente em riste
    chDash: { hip: [12, -74], ln: 22, hd: -8, hF: [46, -4], hB: [-32, 14], fF: [40, -8], fB: [-44, -10], sa: -14, sg: 70 },
    chHop: { hip: [-10, -88], ln: -14, hd: 6, hF: [30, -8], hB: [-20, 24], fF: [24, -14], fB: [-24, -22], sa: -96, sg: 100 },
    chAirDash: { hip: [0, -88], ln: 28, hd: -12, hF: [44, -12], hB: [-40, 12], fF: [20, -34], fB: [-44, -18], sa: -8, sg: 70 },
    chWall: { hip: [-14, -74], ln: -10, hd: 8, hF: [26, -4], hB: [-34, -30], fF: [12, -34], fB: [-34, -8], sa: -88, sg: 96 },
    chWallKick: { hip: [8, -86], ln: 28, hd: -12, hF: [10, 6], hB: [-44, 6], fF: [16, -44], fB: [-44, -10], sa: 150, sg: 84 },

    // ---- as horas do ponteiro (os cortes de base; a mão desce para junto do contrapeso) ----
    // doze horas: o ponteiro no alto, armando
    chC12: { hip: [-8, -84], ln: -6, hd: -2, hF: [10, -48], hB: [-20, 28], fF: [34, 0], fB: [-32, 0], sa: -100, sg: 58, glow: 0.2 },
    // uma hora: subindo em diagonal
    chC1: { hip: [8, -84], ln: -4, hd: -10, hF: [46, -30], hB: [-20, 26], fF: [40, 0], fB: [-30, 0], sa: -58, sg: 58, glow: 0.4 },
    // três horas: corte reto à frente
    chC3: { hip: [14, -74], ln: 18, hd: -4, hF: [58, -6], hB: [-26, 28], fF: [54, 0], fB: [-42, 0], sa: -3, sg: 58, glow: 0.5 },
    // quatro e meia: o corte continua descendo
    chC45: { hip: [12, -72], ln: 20, hd: -2, hF: [54, 10], hB: [-22, 30], fF: [52, 0], fB: [-42, 0], sa: 40, sg: 58, glow: 0.2 },
    // seis horas: baixo, a ponta perto do chão
    chC6W: { hip: [2, -78], ln: 2, hd: 2, hF: [18, -34], hB: [-20, 30], fF: [40, 0], fB: [-40, 0], sa: -132, sg: 58, glow: 0.2 },
    chC6: { hip: [16, -60], ln: 30, hd: -6, hF: [58, 20], hB: [-16, 32], fF: [60, 0], fB: [-48, 0], sa: 50, sg: 58, glow: 0.7 },
    // nove horas: o ponteiro atrás do corpo, armando a varrida
    chC9: { hip: [-4, -76], ln: -6, hd: 4, hF: [-34, -2], hB: [18, 16], fF: [36, 0], fB: [-44, 0], sa: 176, sg: 58, glow: 0.3 },

    // meio-dia: as duas mãos, de cima para baixo, com o corpo inteiro
    chNoonW: { hip: [-10, -86], ln: -12, hd: -6, hF: [0, -54], fF: [34, 0], fB: [-36, 0], sa: -152, sg: 58, sb: 18, sbw: 1, glow: 0.4 },
    chNoonTop: { hip: [-6, -90], ln: -8, hd: -10, hF: [12, -58], fF: [32, 0], fB: [-36, 0], sa: -98, sg: 58, sb: 18, sbw: 1, glow: 0.8 },
    chNoon: { hip: [18, -56], ln: 38, hd: 2, hF: [60, 18], fF: [64, 0], fB: [-52, 0], sa: 34, sg: 60, sb: 20, sbw: 1, glow: 1 },
    // estocada: a mão no contrapeso, o corpo atrás do ponteiro
    chThrustW: { hip: [-16, -72], ln: -8, hd: 2, hF: [-16, 4], hB: [22, -12], fF: [34, 0], fB: [-50, 0], sa: -4, sg: 34, glow: 0.5 },
    chThrust: { hip: [26, -66], ln: 24, hd: -6, hF: [60, -8], hB: [-36, 18], fF: [80, 0], fB: [-54, 0], sa: -2, sg: 34, glow: 1 },
    // subida do ponteiro: das seis às doze, passando pela frente
    chRiseW: { hip: [-4, -54], ln: 26, hd: 4, hF: [34, 30], fF: [42, 0], fB: [-42, 0], sa: 66, sg: 58, sb: 18, sbw: 1, glow: 0.5 },
    chRiseHit: { hip: [8, -82], ln: -4, hd: -12, hF: [48, -14], fF: [40, -4], fB: [-20, 0], sa: -60, sg: 58, sb: 18, sbw: 1, glow: 1 },
    chRiseTop: { hip: [6, -90], ln: -8, hd: -18, hF: [24, -58], fF: [30, -8], fB: [-16, 0], sa: -112, sg: 58, sb: 18, sbw: 1, glow: 0.8 },

    // chutes: o ponteiro fica de pé na mão e o sobretudo abre
    chKickW: { hip: [-6, -86], ln: -6, hd: 2, hF: [30, -2], hB: [-16, 26], fF: [34, -48], fB: [-12, 0], sa: -84, sg: 108 },
    chKick: { hip: [-10, -84], ln: -24, hd: 8, hF: [26, -12], hB: [-20, 22], fF: [90, -66], fB: [-12, 0], sa: -104, sg: 108 },
    // rasteira: o ponteiro cravado de ponta serve de apoio e a perna varre
    chSweepLowW: { hip: [-4, -56], ln: 24, hd: 0, hF: [38, 20], hB: [2, 38], fF: [40, 0], fB: [-40, 0], sa: 86, sg: 112 },
    chSweepLow: { hip: [4, -42], ln: 36, hd: -10, hF: [46, 26], hB: [0, 40], fF: [98, -4], fB: [-24, 0], sa: 84, sg: 112 },

    // ---- entrada e vitória: o relógio de bolso e o ponteiro girando na mão ----
    chWatch: { hip: [0, -86], ln: 4, hd: 12, hF: [38, 10], hB: [24, -26], fF: [18, 0], fB: [-18, 0], sa: -88, sg: 118, aux: 1 },
    chWatchUp: { hip: [0, -88], ln: 0, hd: -4, hF: [38, 4], hB: [34, -40], fF: [18, 0], fB: [-18, 0], sa: -88, sg: 118, aux: 1 },
    chSpinA: { hip: [-2, -84], ln: 0, hd: -4, hF: [48, -18], hB: [-22, 34], fF: [30, 0], fB: [-28, 0], sa: -90, sg: 88 },
    chPlant: { hip: [4, -80], ln: 10, hd: 4, hF: [44, 18], hB: [-18, 40], fF: [34, 0], fB: [-28, 0], sa: 88, sg: 116, glow: 0.5 },
    chBow: { hip: [0, -82], ln: 22, hd: 18, hF: [40, 22], hB: [-6, 52], fF: [20, 0], fB: [-22, 0], sa: -86, sg: 118 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'chCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'chCrouch'], [4, 'chRise', 'o'], [20, 'chFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'chCrouch'], [4, { p: 'chRise', ln: -14 }, 'o'], [20, 'chFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'chFall'], [14, { p: 'chFall', hd: 6, fB: [-18, -4] }, 'sine']], blend: 5 },
    // pulo duplo: sem mortal — o tempo o empurra de novo para cima, com um rastro de silhuetas
    jump2: { k: [[0, { p: 'chTuck', gh: 1 }], [5, { p: 'chRise', gh: 1 }, 'o'], [14, { p: 'chRise', gh: 0.4 }], [22, { p: 'chFall', gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'chTuck', gh: 1 }], [5, { p: 'chRise', ln: -14, gh: 1 }, 'o'], [14, { p: 'chRise', gh: 0.4 }], [22, { p: 'chFall', gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'chLand', sq: 0.92 }], [4, { p: 'chLand', sq: 1 }, 'o'], [14, 'ready', 'sine']], blend: 1 },
    // dash: um salto de quadro, com o rastro de silhuetas no máximo
    dash: { k: [[0, 'ready'], [2, { p: 'chDash', gh: 1 }, 'snap'], [11, { p: 'chDash', gh: 1 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [2, { p: 'chHop', gh: 1 }, 'snap'], [12, { p: 'chHop', gh: 0.7 }], [18, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    airdash: { k: [[0, { p: 'chAirDash', gh: 1 }], [3, { p: 'chAirDash', gh: 1 }, 'o'], [11, { p: 'chAirDash', gh: 0.7 }], [16, { p: 'chFall', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'chHop', gh: 1 }], [3, { p: 'chHop', gh: 1, ln: -24 }, 'o'], [11, { p: 'chHop', gh: 0.6 }], [16, { p: 'chFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'chWall', sq: 0.94 }], [4, { p: 'chWall', sq: 1 }, 'o'], [30, { p: 'chWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'chWall'], [2, 'chWallKick', 'snap'], [7, { p: 'chTuck', rot: -130 }, 'o'], [14, { p: 'chTuck', rot: -320 }], [20, { p: 'chFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'skid', hF: [40, 14], hB: [-20, 30], spear: 1, sa: 86, sg: 110, sbw: 0 }], [7, {}], [12, 'ready', 'sine']], blend: 3 },
    airRecover: { k: [[0, { p: 'chTuck', rot: 0, gh: 0.6 }], [12, { p: 'chTuck', rot: -360, gh: 0.4 }, 'o2'], [20, { p: 'chFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    // entrada: de cabeça baixa, consulta o relógio de bolso; ergue os olhos, fecha o relógio com um
    // estalo, gira o ponteiro uma volta inteira na mão e o finca no chão: está na hora
    intro: {
      k: [
        [0, 'chWatch'], [40, { p: 'chWatch', hd: 16 }, 'sine'], [56, 'chWatchUp', 'o'], [68, { p: 'chWatchUp', hd: -8 }, 'sine'],
        [72, { p: 'chSpinA', aux: 0 }, 'snap'], [78, { p: 'chSpinA', sa: -10 }, 'l'], [84, { p: 'chSpinA', sa: 80 }, 'l'], [90, { p: 'chSpinA', sa: 170 }, 'l'], [96, { p: 'chSpinA', sa: 260 }, 'l'],
        [100, { p: 'chPlant', gh: 0.8 }, 'snap'], [122, { p: 'chPlant', hd: 0 }, 'sine'], [146, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: gira o ponteiro duas vezes, finca-o no chão, abre o relógio, confere a hora e faz a reverência
    victory: {
      k: [
        [0, 'ready'], [8, 'chSpinA', 'o'], [13, { p: 'chSpinA', sa: 0, gh: 0.4 }, 'l'], [18, { p: 'chSpinA', sa: 90 }, 'l'], [23, { p: 'chSpinA', sa: 180 }, 'l'], [28, { p: 'chSpinA', sa: 270 }, 'l'],
        [33, { p: 'chSpinA', sa: 360 }, 'l'], [38, { p: 'chSpinA', sa: 450 }, 'l'], [43, { p: 'chSpinA', sa: 540 }, 'l'], [47, { p: 'chSpinA', sa: 630, gh: 0 }, 'l'],
        [52, { p: 'chPlant', sa: 448 }, 'snap'], [72, { p: 'chWatch', hF: [44, 18], sa: 448, sg: 116, aux: 1 }, 'o'], [100, { p: 'chWatchUp', hF: [44, 18], sa: 448, sg: 116, aux: 1 }, 'sine'],
        [112, { p: 'chBow', hF: [44, 22], sa: 448, sg: 116 }, 'o'], [140, { p: 'chBow', hF: [44, 22], sa: 448, sg: 116, hd: 24 }, 'sine'],
      ],
      blend: 3,
    },
    timeLose: { k: [[0, 'ready'], [24, { p: 'chLand', hd: 22, sq: 1 }, 'sine']], blend: 4 },
  },
};

// postura viva: o peito sobe devagar, a mão de trás aperta as costas e o ponteiro dá um tique a cada
// segundo (um toquinho seco no ângulo, como o ponteiro de um relógio de verdade)
CHAR_DEFS.chrono.look.idleFn = (out, t) => {
  out[PX['hip.1']] += Math.sin(t * 1.9) * 1.1;
  out[PX.hd] += Math.sin(t * 0.8) * 1.6;
  out[PX['hB.1']] += Math.sin(t * 1.3 + 1) * 1.2;
  const u = t % 1;
  out[PX.sa] += u < 0.12 ? (1 - u / 0.12) * 2.2 : 0;
};
