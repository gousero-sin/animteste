// 10. Mestre das Marionetes — MOTOR 3.0. Um titereiro elegante e sinistro que não luta com o próprio
// corpo: move uma cruz de controle de madeira na mão da frente e a marionete pendurada por fios faz
// os golpes. No rig a arma é `puppet`: os parâmetros de pose `pl` (distância) e `pa` (ângulo: 0 à
// frente, −90 para cima, 90 para baixo) colocam o boneco em relação à mão da frente; `pl` 0 = o
// boneco só pende da física (a vista cria um segundo corpo físico pequeno preso por fios). Os golpes
// acertam pela junta `puppet` (o boneco) ou pela linha mão → boneco (os fios esticados).
// O parâmetro livre `aux` escolhe a postura do boneco na vista: 0 mole, 1 soco, 2 mergulho (de cabeça
// na direção do movimento), 3 estrela (girando de braços abertos), 4 chute.
'use strict';

// no motor 3.0 uma perna ou um braço totalmente esticados na pose deixam o joelho/cotovelo sem lado
// definido e o membro "gira" no corpo em cadeia: toda pose dobra um pouco os membros. Pés no chão
// abaixam o quadril; pés no ar e mãos voltam até o alcance (o IK já cortava no comprimento total,
// então os golpes perdem no máximo uns 4 de alcance)
const PP_LEG_MAX = 88, PP_ARM_MAX = 63;
function ppFitLimbs(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, PP_LEG_MAX * PP_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > PP_LEG_MAX) q[f] = [q.hip[0] + dx / d * PP_LEG_MAX, q.hip[1] + dy / d * PP_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > PP_ARM_MAX) q[h] = [q[h][0] / d * PP_ARM_MAX, q[h][1] / d * PP_ARM_MAX];
  }
  return q;
}

// toda pose do titereiro declara a marionete: pendurada (pl 0) a não ser que a pose a estique; assim o
// boneco não "vaza" esticado de uma chave para as seguintes
function ppPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = ppFitLimbs(Object.assign({ pl: 0, pa: 90, aux: 0 }, lib[k]));
  return out;
}

CHAR_DEFS.puppeteer = {
  id: 'puppeteer',
  name: 'Mestre das Marionetes',
  short: 'MARIONETE',
  glyph: '傀',
  engine: 3,
  desc: 'Motor 3.0: um boneco de madeira preso por fios luta por ele. A marionete é um boneco de pano de verdade: balança, chicoteia, é arremessada e volta — e no supremo os fios prendem o oponente.',
  stats: {
    hp: 900, walkF: 260, walkB: 222, run: 600,
    dashV: 1000, dashF: 15, dashInv: [2, 9], bdashV: 920, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1300, jump2V: 1040, jumpX: 340, airAccel: 2500, airMax: 360, jumpPre: 4,
    gravity: 3200, fallMax: 1500, maxJumps: 2, weight: 0.9,
    airDashes: 1, airDashV: 980, airDashF: 14, airDashInv: [1, 6], wallJumpX: 620,
  },
  rig: { scale: 1, weapon: 'puppet', lw: 15, tw: 18, hr: 21 },
  look: {
    accent: '#b48cff', ghost: '#d8c8ff', tint: '#6b4fb3', glowRGB: '200,170,255', smearRGB: '215,190,255',
    smear: 0.9,
    pumpArms: false,
    // casaca longa: as caudas do casaco pendem da cintura com física de tecido (atrás do corpo)
    cloth: [{ type: 'waist', cols: 4, rows: 8, w: 34, len: 82, color: '#1d1030', edge: '#2a1848', line: 'rgba(0,0,0,0.32)', sheen: 'rgba(170,130,255,0.32)', tatter: 0.12, flare: 0.55, wind: 300, lift: 0.8, layer: 'back' }],
    // paleta do titereiro e do boneco
    coat: '#1d1030', coatHi: '#3a2468', lapel: '#8d6cff', gold: '#e6c15a', glove: '#f3eef8',
    porcelain: '#f6f1ee', wood: '#d2a877', woodDark: '#8c5a33', woodLine: '#5a3a1f',
    // marionete: comprimento solto dos fios (do centro da cruz ao quadril do boneco) e escala do boneco
    puppet: { hang: 66, scale: 0.56 },
  },
  poses: ppPoses({
    // guarda: ereto e elegante, a cruz erguida à frente na altura do peito, a outra mão pousada atrás
    ready: { hip: [-6, -84], ln: -3, hd: 3, hF: [42, -20], hB: [-20, 26], fF: [26, 0], fB: [-26, 0] },
    // bloqueio: a cruz e a mão de trás cruzadas à frente (os fios cerram uma cortina)
    guard: { hip: [-8, -80], ln: -2, hd: 6, hF: [30, -26], hB: [26, -4], fF: [30, 0], fB: [-32, 0] },
    // correndo: inclinado, a cruz à frente para o boneco não arrastar
    run: { hip: [6, -82], ln: 18, hd: -6, hF: [34, -14], hB: [-30, 20], fF: [20, 0], fB: [-20, 0] },
    // locomoção
    ppCrouch: { hip: [-4, -56], ln: 20, hd: 4, hF: [34, 10], hB: [12, 40], fF: [34, 0], fB: [-32, 0] },
    ppRise: { hip: [0, -92], ln: 0, hd: -8, hF: [26, -36], hB: [-24, -6], fF: [22, -30], fB: [-10, -12] },
    ppFall: { hip: [0, -92], ln: 4, hd: 4, hF: [30, -8], hB: [-24, 14], fF: [20, -10], fB: [-16, -2] },
    ppTuck: { hip: [0, -88], ln: 24, hd: 10, hF: [26, 10], hB: [16, 26], fF: [24, -46], fB: [4, -40] },
    ppLand: { hip: [-6, -54], ln: 22, hd: 6, hF: [36, 14], hB: [8, 42], fF: [38, 0], fB: [-40, 0] },
    ppDash: { hip: [12, -70], ln: 34, hd: -12, hF: [28, -8], hB: [-44, 18], fF: [46, -6], fB: [-50, -8] },
    ppHop: { hip: [-10, -86], ln: -14, hd: 6, hF: [34, -16], hB: [-22, 20], fF: [26, -16], fB: [-22, -24] },
    ppAirDash: { hip: [0, -88], ln: 30, hd: -12, hF: [24, -20], hB: [-44, 14], fF: [24, -34], fB: [-44, -20] },
    ppWall: { hip: [-14, -74], ln: -10, hd: 8, hF: [30, -6], hB: [-34, -30], fF: [12, -34], fB: [-34, -8] },
    ppWallKick: { hip: [8, -86], ln: 28, hd: -12, hF: [-20, 10], hB: [-46, 6], fF: [16, -44], fB: [-44, -10] },
    // ---- golpes de base (os demais ficam nos arquivos de golpes) ----
    // puxão de fio: o pulso recua um nada e estala a cruz à frente; o boneco soca curto
    ppJabW: { hip: [-8, -84], ln: -6, hd: 2, hF: [18, -22], hB: [-18, 26], fF: [28, 0], fB: [-28, 0], pl: 40, pa: 60 },
    ppJab: { hip: [6, -82], ln: 10, hd: -2, hF: [44, -16], hB: [-20, 26], fF: [40, 0], fB: [-30, 0], pl: 96, pa: 6, aux: 1 },
    // pirueta: a cruz gira no pulso e o boneco roda de braços abertos
    ppTwirlW: { hip: [-6, -84], ln: -2, hd: 0, hF: [26, -30], hB: [-16, 24], fF: [30, 0], fB: [-30, 0], pl: 60, pa: 40 },
    ppTwirl: { hip: [4, -82], ln: 8, hd: -2, hF: [40, -24], hB: [-20, 26], fF: [38, 0], fB: [-32, 0], pl: 112, pa: -8, aux: 3 },
    // estrela de madeira: giro completo com o boneco longe, de braços e pernas abertos
    ppStarW: { hip: [-10, -84], ln: -8, hd: 0, hF: [10, -34], hB: [-24, 20], fF: [30, 0], fB: [-34, 0], pl: 70, pa: 120 },
    ppStar: { hip: [10, -80], ln: 14, hd: -4, hF: [48, -20], hB: [-22, 28], fF: [46, 0], fB: [-34, 0], pl: 140, pa: -18, aux: 3, glow: 0.4 },
    // marionete martelo: a cruz sobe acima da cabeça (o boneco vai ao alto) e desce cravando à frente
    ppHammerW: { hip: [-8, -86], ln: -10, hd: -8, hF: [16, -60], hB: [-16, 20], fF: [30, 0], fB: [-32, 0], pl: 110, pa: -96, aux: 2, glow: 0.3 },
    ppHammerUp: { hip: [-10, -88], ln: -14, hd: -12, hF: [10, -64], hB: [-18, 16], fF: [30, 0], fB: [-34, 0], pl: 130, pa: -92, aux: 2, glow: 0.6 },
    ppHammer: { hip: [12, -66], ln: 30, hd: 4, hF: [44, 2], hB: [-10, 32], fF: [52, 0], fB: [-40, 0], pl: 150, pa: 58, aux: 2, glow: 1 },
    // investida: passo longo e o boneco voa reto até o fim dos fios
    ppChargeW: { hip: [-16, -80], ln: -8, hd: 2, hF: [-2, -30], hB: [-16, 26], fF: [34, 0], fB: [-44, 0], pl: 50, pa: 150, aux: 2, glow: 0.4 },
    ppCharge: { hip: [26, -68], ln: 26, hd: -8, hF: [60, -14], hB: [-24, 30], fF: [80, 0], fB: [-50, 0], pl: 250, pa: 0, aux: 2, glow: 1 },
    // ascensão: a cruz sobe de baixo, o boneco sobe em arco pela frente e leva o oponente
    ppRiseW: { hip: [-4, -62], ln: 20, hd: 4, hF: [28, 22], hB: [-10, 36], fF: [40, 0], fB: [-38, 0], pl: 80, pa: 70, aux: 1 },
    ppRise1: { hip: [8, -82], ln: 2, hd: -8, hF: [38, -12], hB: [-16, 28], fF: [34, 0], fB: [-30, 0], pl: 130, pa: 10, aux: 1, glow: 0.6 },
    ppRise2: { hip: [6, -90], ln: -8, hd: -16, hF: [30, -50], hB: [-20, 18], fF: [30, -6], fB: [-20, 0], pl: 200, pa: -84, aux: 2, glow: 1 },
    // chute do titereiro: chute lateral elegante com a casaca aberta; a cruz fica erguida
    ppKickW: { hip: [-6, -86], ln: -6, hd: 2, hF: [42, -18], hB: [-16, 24], fF: [32, -46], fB: [-12, 0] },
    ppKick: { hip: [-8, -86], ln: -22, hd: 8, hF: [54, -22], hB: [-20, 22], fF: [92, -62], fB: [-12, 0] },
    // rasteira de fio: agacha e a cruz baixa — o boneco varre o chão
    ppSweepW: { hip: [-4, -58], ln: 22, hd: 2, hF: [30, 26], hB: [4, 40], fF: [38, 0], fB: [-38, 0], pl: 60, pa: 120, aux: 4 },
    ppSweep: { hip: [4, -46], ln: 32, hd: -8, hF: [50, 36], hB: [0, 42], fF: [90, -4], fB: [-26, 0], pl: 160, pa: 32, aux: 4 },
    // marionete lançada: a cruz é arremessada à frente (o boneco voa preso aos fios)
    ppThrowW: { hip: [-10, -82], ln: -8, hd: 2, hF: [-10, -30], hB: [-16, 24], fF: [34, 0], fB: [-40, 0], pl: 60, pa: 150, aux: 2, glow: 0.5 },
    ppThrow: { hip: [14, -74], ln: 20, hd: -4, hF: [62, -12], hB: [-18, 30], fF: [52, 0], fB: [-40, 0], glow: 0.8 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'ppCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'ppCrouch'], [4, 'ppRise', 'o'], [20, 'ppFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'ppCrouch'], [4, { p: 'ppRise', ln: -14 }, 'o'], [20, 'ppFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'ppFall'], [14, { p: 'ppFall', hd: 6, fB: [-18, -4] }, 'sine']], blend: 5 },
    jump2: { k: [[0, { p: 'ppTuck', rot: 0, gh: 0.5 }], [4, { p: 'ppTuck', rot: 120 }, 'i2'], [12, { p: 'ppTuck', rot: 330 }, 'o2'], [19, { p: 'ppFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'ppTuck', rot: 0, gh: 0.5 }], [4, { p: 'ppTuck', rot: -120 }, 'i2'], [12, { p: 'ppTuck', rot: -330 }, 'o2'], [19, { p: 'ppFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'ppLand', sq: 0.9 }], [4, { p: 'ppLand', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'ppDash', gh: 1 }, 'o'], [11, { p: 'ppDash', gh: 0.8 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'ppHop', gh: 0.9 }, 'o'], [12, { p: 'ppHop', gh: 0.4 }], [18, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'ppAirDash', gh: 1 }], [3, { p: 'ppAirDash', gh: 1 }, 'o'], [11, { p: 'ppAirDash', gh: 0.6 }], [16, { p: 'ppFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'ppWall', sq: 0.94 }], [4, { p: 'ppWall', sq: 1 }, 'o'], [30, { p: 'ppWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'ppWall'], [2, 'ppWallKick', 'snap'], [7, { p: 'ppTuck', rot: -130 }, 'o'], [14, { p: 'ppTuck', rot: -320 }], [20, { p: 'ppFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'skid', hF: [34, -10], hB: [-24, 24], fF: [42, 0] }], [7, {}], [12, 'ready', 'sine']], blend: 3 },
    airdashB: { k: [[0, { p: 'ppHop', gh: 0.9 }], [3, { p: 'ppHop', gh: 0.9, ln: -26 }, 'o'], [11, { p: 'ppHop', gh: 0.5 }], [16, { p: 'ppFall', gh: 0 }, 'sine']], blend: 2 },
    airRecover: { k: [[0, { p: 'ppTuck', rot: 0 }], [12, { p: 'ppTuck', rot: -360 }, 'o2'], [20, { p: 'ppFall', rot: -360 }, 'sine']], blend: 1 },
  },
};

// postura viva: o peito sobe devagar, a cruz balança de leve no pulso (o boneco oscila nos fios) e a
// cabeça inclina como quem avalia a plateia
CHAR_DEFS.puppeteer.look.idleFn = (out, t) => {
  out[PX['hip.1']] += Math.sin(t * 2.2) * 1.2;
  out[PX['hF.0']] += Math.sin(t * 1.6) * 2.6;
  out[PX['hF.1']] += Math.sin(t * 1.6 + 1.2) * 1.8;
  out[PX['hB.1']] += Math.sin(t * 1.3 + 2) * 1.4;
  out[PX.hd] += Math.sin(t * 0.9) * 2.2;
};
