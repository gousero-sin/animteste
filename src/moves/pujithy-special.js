// Pujithy, o Eremita — especiais, as versões ocultas (Vigília longa, a resposta e o recolhimento), o pesado ↓ e ←, os
// aéreos especiais e o supremo Sexta Luz com a cinemática. A mecânica da lanterna está em moves/pujithy.js.
'use strict';

// o supremo: 12 da abertura + 6 degraus de 26 + 100 do fechamento = 268
const PJT_X_OPEN = 12, PJT_X_STEP_DMG = 26, PJT_X_FINAL_DMG = 100;
const PJT_X_STEP0 = 30, PJT_X_STEP_GAP = 22, PJT_X_STEPS = 6;
const PJT_X_STEP_AT = Array.from({ length: PJT_X_STEPS }, (_, k) => PJT_X_STEP0 + k * PJT_X_STEP_GAP);
const PJT_X_PROFILE = PJT_X_STEP_AT[PJT_X_STEPS - 1] + 14, PJT_X_FINAL = PJT_X_PROFILE + 22, PJT_X_HOME = PJT_X_FINAL + 22, PJT_X_LEN = PJT_X_HOME + 34;
// a rampa de tinta: cada degrau sobe e avança
const PJT_X_RISE = 22, PJT_X_RUN = 26;

// ---------- poses dos especiais ----------
Object.assign(PJT_DEF.poses, pjtPoses({
  // cajado da trilha: o cedro deitado sai inteiro numa mão só, segurado pela base (a outra mão abre para trás)
  pjtTrailW: { hip: [-12, -80], ln: -8, hd: 6, hF: [8, 18], hB: [-30, 20], fF: [30, 0], fB: [-38, 0], sa: -6, sg: 60 },
  pjtTrail: { hip: [26, -72], ln: 26, hd: -8, hF: [62, 0], hB: [-38, 2], fF: [72, 0], fB: [-40, -4], sa: -1, sg: 22 },
  pjtTrailEnd: { hip: [18, -76], ln: 16, hd: -2, hF: [52, 8], hB: [-26, 14], fF: [64, 0], fB: [-38, 0], sa: 4, sg: 40 },
  // passo da estrela: o passo longo e a base do cajado no centro da guarda (as duas mãos empurram)
  pjtStarW: { hip: [-10, -82], ln: -6, hd: 4, hF: [16, 18], hB: [0, 22], fF: [30, 0], fB: [-36, 0], sa: 176, sg: 50, sb: 92 },
  pjtStarStep: { hip: [18, -72], ln: 20, hd: -6, hF: [36, 14], hB: [10, 20], fF: [70, -12], fB: [-40, 0], sa: 178, sg: 66, sb: 108 },
  pjtStar: { hip: [30, -68], ln: 26, hd: -8, hF: [60, 4], hB: [34, 10], fF: [78, 0], fB: [-42, -2], sa: 180, sg: 86, sb: 128 },
  // luz no caminho: a mão de trás tira a lanterna do gancho (quadro 6); ele se curva sobre o cajado fincado e a desce
  // até o chão entre os pés, onde ele está (a alça na altura da argola da lanterna de pé)
  pjtSetW: { hip: [-2, -78], ln: 12, hd: 4, hF: [32, 18], hB: [48, -8], fF: [30, 0], fB: [-30, 0], sa: -78, sg: 104 },
  pjtSet: { hip: [-6, -54], ln: 38, hd: 14, hF: [34, 34], hB: [-26, 60], fF: [40, 0], fB: [-34, 0], sa: -82, sg: 60 },
  pjtSetUp: { hip: [0, -80], ln: 10, hd: 4, hF: [32, 22], hB: [10, 40], fF: [32, 0], fB: [-30, 0], sa: -80, sg: 112 },
  // o chamado de longe: ergue o cajado e o gancho espera a luz voltar
  pjtCall: { hip: [-4, -86], ln: -6, hd: -12, hF: [28, -26], hB: [18, 30], fF: [28, 0], fB: [-30, 0], sa: -84, sg: 74, glow: 0.5 },
  // gume da serra: agacha com o gancho atrás, rente ao chão, e o arco sobe pela frente até o alto
  pjtSawW: { hip: [-10, -60], ln: 20, hd: -4, hF: [8, 34], hB: [-18, 36], fF: [36, 0], fB: [-36, 0], sa: 164, sg: 60, sb: 30 },
  pjtSawMid: { hip: [4, -80], ln: 6, hd: -12, hF: [50, -4], hB: [26, 8], fF: [40, 0], fB: [-32, 0], sa: -12, sg: 44, sb: 18 },
  pjtSaw: { hip: [6, -96], ln: -10, hd: -22, hF: [30, -50], hB: [16, -26], fF: [28, -8], fB: [-26, 0], sa: -70, sg: 40, sb: 16 },
  pjtSawEnd: { hip: [2, -88], ln: -4, hd: -10, hF: [28, -30], hB: [12, -8], fF: [30, 0], fB: [-28, 0], sa: -86, sg: 70 },
  // vigília: o cajado em pé na frente do corpo, as duas mãos no cedro, o capuz baixo e o olhar na estrela
  pjtWatch: { hip: [-4, -82], ln: 4, hd: 12, hF: [28, 8], hB: [20, 26], fF: [30, 0], fB: [-32, 0], sa: -88, sg: 120, sb: 100 },
  pjtWatchLong: { hip: [-6, -78], ln: 2, hd: 14, hF: [28, 4], hB: [20, 22], fF: [32, 0], fB: [-34, 0], sa: -88, sg: 122, sb: 102, glow: 0.4 },
  pjtWatchEnd: { hip: [-2, -84], ln: 6, hd: 8, hF: [30, 20], hB: [14, 36], fF: [30, 0], fB: [-30, 0], sa: -84, sg: 116 },
  // a resposta: agacha e varre rente com o cajado inteiro num arco largo, sem sair do lugar
  pjtAnswerW: { hip: [-6, -64], ln: 18, hd: 4, hF: [22, 30], hB: [4, 36], fF: [34, 0], fB: [-36, 0], sa: 150, sg: 70, sb: 40 },
  pjtAnswer: { hip: [0, -54], ln: 28, hd: -4, hF: [56, 34], hB: [36, 38], fF: [44, 0], fB: [-40, 0], sa: 8, sg: 30, sb: 12 },
  pjtAnswerEnd: { hip: [0, -60], ln: 22, hd: 0, hF: [52, 30], hB: [30, 34], fF: [42, 0], fB: [-38, 0], sa: 14, sg: 44, sb: 18 },
  // raiz exposta: o pesado ↓ (o cajado no limite da frente, rente aos pés)
  pjtRootW: { hip: [-10, -66], ln: 14, hd: 0, hF: [10, 30], hB: [-14, 32], fF: [34, 0], fB: [-40, 0], sa: 160, sg: 60, sb: 30 },
  pjtRoot: { hip: [16, -50], ln: 32, hd: -4, hF: [62, 34], hB: [40, 38], fF: [60, 0], fB: [-44, 0], sa: 6, sg: 34, sb: 14 },
  // porteira de cedro: o cabo atravessado na frente do peito, as duas mãos juntas, e o empurrão
  pjtGateW: { hip: [-10, -82], ln: -6, hd: 6, hF: [12, 6], hB: [8, 10], fF: [30, 0], fB: [-36, 0], sa: -96, sg: 116, sb: 60 },
  pjtGate: { hip: [22, -76], ln: 22, hd: -6, hF: [54, 0], hB: [50, 6], fF: [62, 0], fB: [-42, 0], sa: -92, sg: 118, sb: 62 },
  // lua no bambu: no ar, o cajado gira de trás da cabeça até embaixo, à frente
  pjtMoonW: { hip: [0, -92], ln: -14, hd: 6, hF: [16, -42], hB: [-6, -36], fF: [18, -36], fB: [-14, -22], sa: -150, sg: 70, sb: 30 },
  pjtMoonMid: { hip: [0, -90], ln: 8, hd: -6, hF: [52, -18], hB: [32, -8], fF: [24, -32], fB: [-16, -20], sa: -40, sg: 50, sb: 22 },
  pjtMoon: { hip: [0, -88], ln: 22, hd: -10, hF: [48, 24], hB: [30, 26], fF: [22, -30], fB: [-16, -16], sa: 50, sg: 50, sb: 22 },
  // degrau de pedra: cai reto com a ponta do cajado embaixo, as duas mãos no cedro
  pjtStepW: { hip: [0, -92], ln: -6, hd: 6, hF: [22, -30], hB: [14, -14], fF: [16, -36], fB: [-14, -22], sa: -96, sg: 70, sb: 40 },
  pjtStepDive: { hip: [0, -90], ln: 10, hd: 10, hF: [30, 18], hB: [22, 4], fF: [12, -22], fB: [-14, -10], sa: 86, sg: 70, sb: 46 },
  pjtStepLand: { hip: [4, -56], ln: 24, hd: 12, hF: [36, 34], hB: [22, 28], fF: [36, 0], fB: [-36, 0], sa: 88, sg: 76, sb: 52 },
  // ---- supremo ----
  pjtSixRaise: { hip: [-4, -90], ln: -8, hd: -16, hF: [26, -46], hB: [-20, 18], fF: [24, 0], fB: [-28, 0], sa: -88, sg: 64, glow: 1 },
  pjtSixStrike: { hip: [10, -84], ln: 12, hd: 2, hF: [46, 8], hB: [24, 18], fF: [44, 0], fB: [-30, 0], sa: 34, sg: 60, sb: 30, glow: 0.7 },
  pjtSixClimb: { hip: [6, -88], ln: 6, hd: -4, hF: [34, 14], hB: [4, 30], fF: [30, -16], fB: [-26, 0], sa: -60, sg: 100, glow: 0.6 },
  pjtSixProfile: { hip: [-2, -90], ln: 0, hd: -6, hF: [30, -20], hB: [-10, 30], fF: [22, 0], fB: [-24, 0], sa: -86, sg: 80, glow: 1 },
  pjtSixSweepW: { hip: [-10, -70], ln: 16, hd: 0, hF: [6, 28], hB: [-16, 30], fF: [36, 0], fB: [-40, 0], sa: 168, sg: 60, sb: 30 },
  pjtSixSweep: { hip: [14, -60], ln: 26, hd: -6, hF: [62, 16], hB: [40, 22], fF: [56, 0], fB: [-44, 0], sa: -8, sg: 30, sb: 12, glow: 1 },
}));

Object.assign(MOVES.pujithy, {
  SN: {
    name: 'Cajado da Trilha', special: true, s: 11, a: 4, r: 19,
    desc: 'Estende o cajado inteiro na horizontal, segurado pela base, e pune quem deu um passo dentro do alcance. A ponta do gancho chega mais longe que qualquer golpe de mão dele.',
    anim: [[0, 'ready'], [6, { p: 'pjtTrailW', gh: 0.1 }, 'o'], [11, { p: 'pjtTrail', gh: 1 }, 'snap'], [15, 'pjtTrail'], [23, { p: 'pjtTrailEnd', gh: 0 }, 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [10, 420], [14, 60], [16, 0]],
    hits: [{ f: 11, n: 4, seg: PJT_STAFF_F, pad: 16, dmg: 62, stun: 24, bstun: 16, kb: [660, 0], akb: [560, -300], stop: 8, h: 'mid', fx: 'pjtStaff', sfx: 'pjtWood', big: 1, chip: 5 }],
    ev: [[6, 'pjtDrawFx'], [11, 'pjtTrailFx']],
    cancel: ['X'], cw: [11, 30],
  },
  SF: {
    name: 'Passo da Estrela', special: true, s: 12, a: 6, r: 20,
    desc: 'Dá um passo longo que cobre a distância e crava a base do cajado no centro da guarda com as duas mãos. Quem defende perde muita guarda e é empurrado para trás.',
    anim: [[0, 'ready'], [5, { p: 'pjtStarW', gh: 0.2 }, 'o'], [10, { p: 'pjtStarStep', gh: 0.7 }, 'o'], [12, { p: 'pjtStar', gh: 1 }, 'snap'], [18, { p: 'pjtStar', gh: 0.4 }], [27, { p: 'pjtStarStep', gh: 0 }, 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [6, 0], [7, 760], [12, 520], [15, 0]],
    hits: [{ f: 12, n: 6, seg: ['hB', 'butt'], pad: 28, dmg: 58, stun: 24, bstun: 18, kb: [600, 0], akb: [520, -320], g: 44, stop: 8, h: 'mid', fx: 'pjtStar', sfx: 'pjtStarStep', big: 1, chip: 6 }],
    ev: [[5, 'pjtStepFx'], [12, 'pjtStarFx']],
    cancel: ['X'], cw: [14, 32],
  },
  // a lanterna: pousa no quadro 14 (o recolhimento é a versão oculta SD~R, trocada no afterState)
  SD: {
    name: 'Luz no Caminho', special: true, s: 14, a: 2, r: 10,
    desc: 'Tira a lanterna do gancho, curva-se e a deixa no caminho, onde ele está: por 240 quadros a luz cobre 185 u para cada lado. Com a luz no chão, chama a única lanterna de volta para a mão, de qualquer distância.',
    anim: [[0, 'ready'], [6, { p: 'pjtSetW', gh: 0 }, 'o'], [12, { p: 'pjtSet', sq: 0.97 }, 'sine'], [14, { p: 'pjtSet', sq: 1, glow: 0.6 }, 'snap'], [18, 'pjtSet'], [26, 'pjtSetUp', 'sine']],
    hits: [],
    ev: [[6, 'pjtHookFx'], [14, 'pjtSetFx']],
    script: pjtSetScript,
    cancel: ['X'], cw: [16, 26],
  },
  'SD~R': {
    name: 'Luz no Caminho (recolher)', special: true, hidden: true, s: 14, a: 2, r: 10,
    anim: [[0, 'ready'], [6, { p: 'pjtCall', gh: 0 }, 'o'], [12, { p: 'pjtCall', hF: [28, -32] }, 'sine'], [14, { p: 'pjtCall', glow: 1 }, 'snap'], [18, { p: 'pjtSetUp', glow: 0.4 }, 'o'], [26, 'ready', 'sine']],
    hits: [],
    ev: [[6, 'pjtCallFx']],
    script: pjtRecallScript,
    cancel: ['X'], cw: [16, 26],
  },
  SU: {
    name: 'Gume da Serra', special: true, s: 9, a: 6, r: 22,
    desc: 'Agacha com o gancho rente ao chão e ergue a ponta do cajado num arco pela frente até o alto: corta quem salta e o lança para cima.',
    anim: [[0, 'ready'], [4, { p: 'pjtSawW', gh: 0.2 }, 'o'], [9, { p: 'pjtSawMid', gh: 0.9 }, 'snap'], [12, { p: 'pjtSaw', gh: 0.8 }, 'o'], [15, { p: 'pjtSaw', gh: 0.3 }], [26, { p: 'pjtSawEnd', gh: 0 }, 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [8, 160], [12, 0]],
    inv: [4, 9],
    hits: [{ f: 9, n: 6, seg: PJT_STAFF, pad: 22, dmg: 64, stun: 34, bstun: 15, kb: [120, -1080], akb: [100, -1060], stop: 9, h: 'mid', fx: 'pjtUp', sfx: 'pjtSaw', big: 1, chip: 5 }],
    ev: [[4, 'pjtDrawFx'], [9, 'pjtSawFx']],
    cancel: ['X'], cw: [14, 32],
  },
  // a Vigília: a janela curta (5–7); a longa é a versão SB~L, trocada no afterState pela decisão do onStart
  SB: {
    name: 'Vigília', special: true, s: 5, a: 3, r: 20,
    desc: 'Firma o cajado em pé na frente do corpo e espera. Um golpe de perto que chegue dentro da janela leva a varrida no lugar. Com os dois dentro da luz a janela vai do quadro 5 ao 12; fora dela, do 5 ao 7. Agarrão e projétil passam.',
    counter: [5, 7], counterStay: true, counterMove: 'SB~R', counterInv: 12,
    anim: [[0, 'ready'], [3, { p: 'pjtWatch', gh: 0.2 }, 'o'], [5, { p: 'pjtWatch', sq: 0.98 }, 'snap'], [8, 'pjtWatch'], [16, { p: 'pjtWatchEnd', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    hits: [],
    ev: [[5, 'pjtWoodOnFx'], [8, 'pjtWoodOffFx']],
  },
  'SB~L': {
    name: 'Vigília (janela longa)', special: true, hidden: true, s: 5, a: 8, r: 20,
    counter: [5, 12], counterStay: true, counterMove: 'SB~R', counterInv: 12,
    anim: [[0, 'ready'], [3, { p: 'pjtWatchLong', gh: 0.2 }, 'o'], [5, { p: 'pjtWatchLong', sq: 0.98 }, 'snap'], [13, { p: 'pjtWatchLong', hd: 16 }, 'sine'], [21, { p: 'pjtWatchEnd', gh: 0 }, 'o'], [33, 'ready', 'sine']],
    hits: [],
    ev: [[5, 'pjtWoodOnFx'], [13, 'pjtWoodOffFx']],
  },
  // a resposta (oculta): a varrida no lugar
  'SB~R': {
    name: 'Resposta da Vigília', special: true, hidden: true, s: 5, a: 4, r: 18,
    anim: [[0, 'pjtWatch'], [3, { p: 'pjtAnswerW', gh: 0.4 }, 'o'], [5, { p: 'pjtAnswer', gh: 1 }, 'snap'], [9, 'pjtAnswer'], [17, { p: 'pjtAnswerEnd', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    hits: [{ f: 5, n: 4, box: [-10, -150, 250, 150], dmg: 55, stun: 30, bstun: 14, kb: [380, -260], akb: [380, -300], kd: true, stop: 10, h: 'mid', fx: 'pjtSweepBig', sfx: 'pjtAnswer', big: 1, chip: 4, react: 'pjtSwept' }],
    ev: [[3, 'pjtAnswerFx']],
    cancel: ['X'], cw: [9, 22],
  },
  HD: {
    name: 'Raiz Exposta', s: 15, a: 4, r: 22,
    desc: 'Agacha e varre os pés do rival com o cajado inteiro, rente ao chão, no limite da frente. Derruba de longe quem fica parado na ponta do alcance.',
    anim: [[0, 'ready'], [7, { p: 'pjtRootW', gh: 0.1 }, 'o'], [13, { p: 'pjtRootW', hip: [-12, -62] }, 'sine'], [15, { p: 'pjtRoot', gh: 1 }, 'snap'], [19, 'pjtRoot'], [28, { p: 'pjtRootW', gh: 0 }, 'o'], [41, 'ready', 'sine']],
    vel: [[0, 0], [13, 0], [14, 260], [17, 0]],
    hits: [{ f: 15, n: 4, seg: PJT_STAFF_F, pad: 18, dmg: 60, stun: 24, bstun: 16, kb: [260, 0], kd: true, stop: 8, h: 'low', fx: 'pjtSweepBig', sfx: 'pjtSweep', big: 1, chip: 5 }],
    ev: [[7, 'pjtDrawFx'], [15, 'pjtRootFx']],
    cancel: ['S', 'X'], cw: [15, 34],
  },
  HB: {
    name: 'Porteira de Cedro', s: 10, a: 5, r: 20,
    desc: 'Recolhe as mãos junto ao peito com o cajado atravessado na frente, como a tranca de uma porteira, e empurra com o cabo: tira de cima quem está colado nele.',
    anim: [[0, 'ready'], [5, { p: 'pjtGateW', gh: 0.2 }, 'o'], [10, { p: 'pjtGate', gh: 1 }, 'snap'], [15, 'pjtGate'], [24, { p: 'pjtGateW', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [8, 0], [9, 420], [13, 60], [15, 0]],
    hits: [{ f: 10, n: 5, box: [0, -180, 120, 170], dmg: 54, stun: 26, bstun: 16, kb: [760, -40], akb: [700, -320], stop: 9, h: 'mid', fx: 'pjtGate', sfx: 'pjtGate', big: 1, chip: 5, react: 'pjtShoved' }],
    ev: [[5, 'pjtStepFx'], [10, 'pjtGateFx']],
    cancel: ['S', 'X'], cw: [10, 30],
  },
  JS: {
    name: 'Lua no Bambu', special: true, s: 8, a: 9, r: 14, air: true, landLag: 7,
    desc: 'No ar, gira o cajado num semicírculo de trás da cabeça até embaixo, à frente, como a lua que passa entre os bambus: cobre a travessia por cima do rival.',
    anim: [[0, 'pjtFall'], [4, { p: 'pjtMoonW', gh: 0.2 }, 'o'], [8, { p: 'pjtMoonMid', gh: 1 }, 'snap'], [13, { p: 'pjtMoon', gh: 0.8 }, 'o'], [17, { p: 'pjtMoon', gh: 0.3 }], [31, { p: 'pjtFall', gh: 0 }, 'sine']],
    impulse: [[8, -200]],
    hits: [{ f: 8, n: 9, seg: PJT_STAFF, pad: 20, dmg: 56, stun: 22, bstun: 14, kb: [300, -140], akb: [300, -360], stop: 8, h: 'high', fx: 'pjtMoon', sfx: 'pjtMoon', big: 1, chip: 4 }],
    ev: [[4, 'pjtLiftFx'], [8, 'pjtMoonFx']],
  },
  JSD: {
    name: 'Degrau de Pedra', special: true, s: 7, a: 26, r: 12, air: true, landEnds: true, landLag: 16,
    desc: 'Encolhe as pernas e cai reto com a ponta do cajado embaixo: crava no chão quem estiver no caminho. Ao pousar fica 16 quadros apoiado no cajado, à vista de todos.',
    anim: [[0, 'pjtFall'], [4, { p: 'pjtStepW', gh: 0.3 }, 'o'], [7, { p: 'pjtStepDive', gh: 1 }, 'snap'], [33, { p: 'pjtStepDive', gh: 0.7 }], [38, { p: 'pjtStepLand', gh: 0 }, 'o'], [45, 'ready', 'sine']],
    impulse: [[7, 1500, 40]],
    hits: [{ f: 7, n: 26, seg: [PJT_STAFF, PJT_LEG], pad: 24, dmg: 58, stun: 24, bstun: 14, kb: [200, 0], akb: [140, 760], gb: true, stop: 8, h: 'high', fx: 'pjtStaffBig', sfx: 'pjtStone', big: 1, chip: 4 }],
    ev: [[4, 'pjtLiftFx'], [7, 'pjtDiveFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'pjtStoneFx', mv: 'JSD' }); },
  },
  // ---------- supremo ----------
  X: {
    name: 'Sexta Luz', super: true, special: true, freeze: 18, s: 16, a: 8, r: 26,
    desc: 'Ergue o cajado e a estrela da lanterna se desfaz em seis pontos. Um toque do gancho confirma, o caminho apaga e abre seis degraus de luz numa encosta de tinta. Ele sobe tocando cada degrau, a sexta luz mostra os dois de perfil e a varrida fecha o círculo.',
    anim: [[0, 'ready'], [6, { p: 'pjtSixRaise', gh: 0.2 }, 'o'], [14, { p: 'pjtSixRaise', hF: [26, -50] }, 'sine'], [16, { p: 'pjtSixStrike', gh: 1 }, 'snap'], [24, 'pjtSixStrike'], [36, { p: 'pjtSetUp', gh: 0 }, 'o'], [50, 'ready', 'sine']],
    vel: [[0, 0], [12, 0], [14, 680], [20, 0]],
    hits: [{ f: 16, n: 8, box: [-50, -210, 310, 210], dmg: PJT_X_OPEN, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'pjtXOpen', sfx: 'pjtXOpen', chip: 24, g: 60, big: 2, cine: 'pjtSextaLuz' }],
    ev: [[2, 'pjtSupremeCallFx'], [16, 'pjtSupremeTouchFx']],
  },
});

// ---------- cinemática do supremo: Sexta Luz ----------
PJT_DEF.anims['cine.pjtSextaLuz'] = {
  k: [
    [0, { p: 'pjtSixStrike', gh: 0.4 }], [10, { p: 'pjtSixRaise', sq: 0.97 }, 'o'], [22, { p: 'pjtSixRaise', sq: 1 }, 'sine'],
    // sobe a encosta: em cada degrau o gancho toca a luz e o pé de trás sobe
    ...PJT_X_STEP_AT.flatMap(f => [[f - 8, { p: 'pjtSixClimb', gh: 0.3 }, 'o'], [f, { p: 'pjtSixStrike', gh: 1 }, 'snap'], [f + 6, { p: 'pjtSixStrike', gh: 0.4 }]]),
    [PJT_X_PROFILE, { p: 'pjtSixProfile', gh: 0 }, 'sine'], [PJT_X_FINAL - 8, { p: 'pjtSixSweepW', gh: 0.4 }, 'o'], [PJT_X_FINAL, { p: 'pjtSixSweep', gh: 1 }, 'snap'],
    [PJT_X_FINAL + 8, 'pjtSixSweep'], [PJT_X_HOME, { p: 'pjtSetUp', gh: 0, glow: 0.6 }, 'o'], [PJT_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.pjtSextaLuz = {
  len: PJT_X_LEN, aAnim: 'cine.pjtSextaLuz',
  vAnim: [[0, 'cineHit'], [20, 'airHit'], [PJT_X_STEP0 - 2, 'cineHitLoop'], [PJT_X_PROFILE, 'airHit'], [PJT_X_FINAL - 4, 'cineHit']],
  setup(M, A, D) {
    pjtInit(M, A);
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 40;
    const run = PJT_X_STEPS * PJT_X_RUN;
    // a encosta sobe para a frente: o começo fica onde cabe a subida inteira
    const ax = clamp(A.x, -lim + 60 + (f < 0 ? run + 200 : 0), lim - 60 - (f > 0 ? run + 200 : 0));
    const vx0 = ax + f * 150;
    // a lanterna real fica onde estava (no chão, no ponto; na mão, no gancho): a cena projeta outra
    emit(M, 'pjtXSetup', A, { target: D.slot, side: f, ax, cx: pjtCenterOf(A), fixed: A.pjtMode === PJT_FLOOR });
    const aKeys = [[0, A.x, 0], [12, ax, 0, 'o']];
    const vKeys = [[0, D.x, D.y], [20, vx0, -60, 'o']];
    PJT_X_STEP_AT.forEach((g, k) => {
      const x = ax + f * PJT_X_RUN * (k + 1), y = -PJT_X_RISE * (k + 1);
      aKeys.push([g - 8, ax + f * PJT_X_RUN * k, -PJT_X_RISE * k, 'sine'], [g, x, y, 'o']);
      vKeys.push([g, vx0 + f * PJT_X_RUN * (k + 1), y - 80 - k * 6, 'o']);
    });
    const top = -PJT_X_RISE * PJT_X_STEPS, topX = ax + f * run;
    aKeys.push([PJT_X_PROFILE, topX, top, 'sine'], [PJT_X_FINAL - 6, topX - f * 20, top, 'sine'], [PJT_X_FINAL, topX + f * 30, top, 'o'], [PJT_X_HOME, topX + f * 30, 0, 'i2'], [PJT_X_LEN, topX + f * 30, 0]);
    vKeys.push([PJT_X_PROFILE, topX + f * 150, top - 120, 'sine'], [PJT_X_FINAL - 1, topX + f * 130, top - 110, 'sine']);
    return { a: aKeys, v: vKeys };
  },
  events: [
    [2, 'pjtXInk'], [14, 'pjtXStars'],
    ...PJT_X_STEP_AT.map((f, k) => [f, 'pjtXStep', { k }]),
    ...PJT_X_STEP_AT.map((f, k) => [f, 'dmg', { dmg: PJT_X_STEP_DMG, fx: 'pjtLightStep', sfx: k < 5 ? 'pjtXStep' : 'pjtXStepTop', big: k === 5 ? 1 : 0 }]),
    [PJT_X_PROFILE, 'pjtXProfile'], [PJT_X_FINAL - 8, 'pjtXCircle'], [PJT_X_HOME, 'pjtXHome'],
  ],
  final: { f: PJT_X_FINAL, hit: { dmg: PJT_X_FINAL_DMG, stun: 44, kb: [880, -520], akb: [880, -560], wb: true, stop: 20, h: 'mid', fx: 'pjtXFinal', sfx: 'pjtXFinal', big: 2 } },
  cam: [[0, 'mid', 1.05], [14, 'mid', 0.84], [PJT_X_STEP0, 'mid', 0.9], [PJT_X_PROFILE, 'mid', 0.86], [PJT_X_FINAL - 8, 'mid', 1.0], [PJT_X_FINAL, 'victim', 1.18], [PJT_X_HOME, 'mid', 0.9], [PJT_X_LEN, 'mid', 1.0]],
};
// o centro da luz para a cena (no chão, o ponto; na mão, o próprio Pujithy)
function pjtCenterOf(F) { return F.pjtMode === PJT_FLOOR ? F.pjtCx : F.x; }
