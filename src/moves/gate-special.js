// Mestre dos Portais — especiais, saídas de porta, aéreos com especial, o supremo e a IA.
//   especial      Chave Lançada        a chave girando (PROJ.prtKey): acerta (34 e alçapão aos pés do rival), crava na
//                                      parede (porta na parede), cai (alçapão onde cair) ou sobe ao teto (escotilha)
//   → especial    Mergulho na Porta    corre de chave em riste; cruzando uma porta aberta dele sai pela outra (SF_out);
//                                      sem porta, aríete de dois acertos
//   ↓ especial    Alçapão              crava a chave no chão 140 à frente e gira: alçapão ali (aquece 12)
//   ↑ especial    Escotilha            anti-aéreo de rebatida, invulnerável de 1 a 6; a chave segue e abre a escotilha
//   ← especial    Porta de Pé          bate no chão, 90 atrás dele, uma porta de boca virada para ele (armadilha)
//   no ar         Chave em Mergulho    arremessa a chave a 45° para baixo: alçapão onde cravar
//   no ar ↓       Pisar no Alçapão     mergulho reto; sobre alçapão dele sai pela outra porta (JSD_out)
//   supremo       A Casa de Mil Portas CINE.prtHall
'use strict';

const PRT_X_LEN = 300, PRT_X_FINAL = 260, PRT_X_OPEN = 10, PRT_X_FINAL_DMG = 110, PRT_X_PUSH = 560;
// cinco travessias rebatidas: o Porteiro já está na porta seguinte
const PRT_X_BATS = [[80, 30], [110, 32], [140, 34], [170, 36], [200, 38]];

Object.assign(PRT_DEF.poses, prtPoses({
  // chave lançada: o braço leva a chave para trás e solta girando (a mão fica vazia)
  prtThrowW: { hip: [-8, -84], ln: -8, hd: 0, hF: [-22, -30], hB: [20, 10], fF: [30, 0], fB: [-36, 0], sa: -160, sg: 40 },
  prtThrow: { hip: [16, -80], ln: 18, hd: -10, hF: [56, -20], hB: [-24, 24], fF: [52, 0], fB: [-34, -4], sa: -10, sg: 40, spear: 0, aux: 0.6 },
  prtThrowEnd: { hip: [12, -82], ln: 12, hd: -6, hF: [44, -2], hB: [-22, 28], fF: [48, 0], fB: [-34, 0], spear: 0 },
  // mergulho na porta: corre de chave em riste, os dentes na frente
  prtLanceW: { hip: [-10, -74], ln: 10, hd: -4, hF: [14, 0], hB: [-6, 8], fF: [30, 0], fB: [-46, 0], sa: 0, sg: 54, sb: 86, sbw: 1 },
  prtLance: { hip: [22, -66], ln: 34, hd: -14, hF: [52, -2], hB: [20, 6], fF: [58, 0], fB: [-50, -14], sa: 0, sg: 30, sb: 66, sbw: 1, glow: 0.6, aux: 0.8 },
  prtLance2: { hip: [26, -66], ln: 36, hd: -14, hF: [58, -6], hB: [26, 2], fF: [-30, -10], fB: [56, 0], sa: -4, sg: 28, sb: 64, sbw: 1, glow: 0.8, aux: 1 },
  // alçapão: ergue a chave e a crava no chão à frente, depois gira a cabeça da chave
  prtStabW: { hip: [-6, -80], ln: -6, hd: -4, hF: [22, -40], hB: [12, -34], fF: [30, 0], fB: [-34, 0], sa: -60, sg: 30, sb: 8, sbw: 1 },
  prtStab: { hip: [16, -60], ln: 34, hd: -14, hF: [48, 30], hB: [36, 24], fF: [58, 0], fB: [-40, 0], sa: 52, sg: 28, sb: 8, sbw: 1, glow: 0.6 },
  prtStabTurn: { hip: [14, -60], ln: 32, hd: -10, hF: [46, 28], hB: [34, 22], fF: [58, 0], fB: [-40, 0], sa: 52, sg: 28, sb: 8, sbw: 1, glow: 0.9, aux: 1 },
  // escotilha: de rebatida para cima e a chave vai embora para o teto
  prtSky: { hip: [4, -92], ln: -14, hd: -24, hF: [16, -58], hB: [8, -54], fF: [30, 0], fB: [-26, -10], sa: -92, sg: 26, sb: 8, sbw: 1, glow: 1, aux: 0.8 },
  prtSkyEmpty: { hip: [2, -90], ln: -10, hd: -20, hF: [14, -58], hB: [-20, -30], fF: [28, 0], fB: [-26, -6], spear: 0 },
  // porta de pé: meia-volta e a chave bate no chão atrás
  prtSlamW: { hip: [-4, -86], ln: -16, hd: 6, hF: [6, -52], hB: [-8, -46], fF: [30, 0], fB: [-30, 0], sa: -100, sg: 30, sb: 8, sbw: 1, turn: 0.2 },
  prtSlam: { hip: [-18, -70], ln: -30, hd: 16, hF: [-44, 26], hB: [-34, 20], fF: [34, 0], fB: [-50, 0], sa: 120, sg: 30, sb: 8, sbw: 1, glow: 0.7, turn: 0.35 },
  prtSlamEnd: { hip: [-14, -74], ln: -20, hd: 10, hF: [-36, 30], hB: [-26, 24], fF: [32, 0], fB: [-46, 0], sa: 104, sg: 30, sb: 8, sbw: 1, turn: 0.2 },
  // no ar: a chave a 45° para baixo e o mergulho reto
  prtAirThrowW: { hip: [0, -92], ln: -10, hd: -2, hF: [-10, -36], hB: [-22, 10], fF: [22, -36], fB: [-14, -22], sa: -150, sg: 40 },
  prtAirThrow: { hip: [0, -90], ln: 26, hd: -12, hF: [48, 20], hB: [-26, 14], fF: [24, -34], fB: [-14, -16], spear: 0, aux: 0.6 },
  prtStompW: { hip: [0, -94], ln: -6, hd: 4, hF: [24, -20], hB: [-24, -10], fF: [22, -52], fB: [-12, -40], sa: -90, sg: 50 },
  prtStomp: { hip: [0, -90], ln: 4, hd: 10, hF: [26, 24], hB: [-28, 16], fF: [16, 0], fB: [-18, -26], sa: 90, sg: 40, glow: 0.6, aux: 1 },
  // saída de porta: o pé que sai primeiro e a pancada de saída
  prtOutHit: { hip: [26, -70], ln: 30, hd: -12, hF: [56, -8], hB: [26, 0], fF: [60, 0], fB: [-46, -12], sa: 0, sg: 28, sb: 64, sbw: 1, glow: 1, aux: 1 },
  prtOutDrop: { hip: [0, -90], ln: 14, hd: 12, hF: [40, 26], hB: [30, 30], fF: [14, -6], fB: [-20, -28], sa: 70, sg: 30, sb: 10, sbw: 1, glow: 1, aux: 1 },
  // supremo: a chave erguida que gira no ar
  prtXRaise: { hip: [0, -90], ln: -6, hd: -16, hF: [16, -56], hB: [10, -52], fF: [16, 0], fB: [-16, 0], sa: -90, sg: 20, sb: 6, sbw: 1, glow: 1, aux: 0 },
}));

// escotilha: a chave segue para cima e abre a escotilha acima dele (a mão fica vazia)
function prtSkyScript(M, F, O, f) {
  if (f === 14) spawnProjectile(M, F, O, 'prtKey', { up: 1 });
}
// alçapão: a chave crava 140 à frente
function prtStabScript(M, F, O, f) {
  if (f === 10) prtOpenDoor(M, F, 'floor', F.x + F.face * 140, 0, { warm: 12 });
}
// porta de pé: 90 atrás dele, de boca virada para ele
function prtSlamScript(M, F, O, f) {
  if (f === 9) prtOpenDoor(M, F, 'stand', F.x - F.face * 90, F.face);
}

Object.assign(MOVES.gate, {
  SN: {
    name: 'Chave Lançada', s: 10, a: 3, r: 20, special: true, cd: 50,
    desc: 'Arremessa a Chave-Mestra girando. Acerta: 34 e um alçapão aos pés do rival. Crava na parede: porta na parede. Cai: alçapão onde cair.',
    anim: [[0, 'ready'], [5, { p: 'prtThrowW', gh: 0.2 }, 'o'], [9, { p: 'prtThrowW', hip: [-10, -84] }], [10, { p: 'prtThrow', gh: 0.6 }, 'snap'], [16, 'prtThrow'], [24, 'prtThrowEnd', 'o'], [33, 'ready', 'sine']],
    proj: [[10, 'prtKey']],
    ev: [[5, 'prtJingleFx'], [10, 'prtThrowFx']],
    cancel: ['X'], cw: [10, 24],
  },
  SF: {
    name: 'Mergulho na Porta', s: 6, a: 22, r: 14, special: true, lateHits: 2,
    desc: 'Corre 22 quadros de chave em riste. Cruzando uma porta aberta dele, mergulha e sai pela outra já batendo. Sem porta, é um aríete de dois acertos.',
    anim: [[0, 'ready'], [4, { p: 'prtLanceW', gh: 0.3 }, 'o'], [6, { p: 'prtLance', gh: 1 }, 'snap'], [12, { p: 'prtLance2', gh: 1 }, 'sine'], [18, { p: 'prtLance', gh: 1 }, 'sine'], [24, { p: 'prtLance2', gh: 0.8 }, 'sine'], [30, { p: 'prtRamEnd', gh: 0.2 }, 'o'], [42, 'ready', 'sine']],
    vel: [[0, 0], [5, 0], [6, 820], [26, 760], [30, 0]],
    hits: [
      { f: 9, n: 6, seg: [PRT_TEETH, PRT_ARM], pad: 26, dmg: 24, stun: 26, bstun: 12, kb: [160, 0], stop: 5, h: 'mid', fx: 'prtBoltHit', sfx: 'prtRam' },
      { f: 18, n: 8, seg: [PRT_TEETH, PRT_ARM], pad: 28, dmg: 30, stun: 26, bstun: 14, kb: [560, -120], stop: 7, h: 'mid', fx: 'prtRamHit', sfx: 'prtRam', big: 1, chip: 4 },
    ],
    ev: [[4, 'prtJingleFx'], [6, 'prtLanceFx']],
    cancel: ['X'], cw: [12, 32],
  },
  SD: {
    name: 'Alçapão', s: 10, a: 4, r: 22, special: true,
    desc: 'Crava a chave no chão 140 à frente e gira: um alçapão abre ali. A ponta da chave acerta baixo.',
    anim: [[0, 'ready'], [5, { p: 'prtStabW', gh: 0.2 }, 'o'], [10, { p: 'prtStab', gh: 0.7 }, 'snap'], [14, 'prtStab'], [18, { p: 'prtStabTurn', gh: 0.3 }, 'o'], [24, 'prtStab', 'sine'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 120], [10, 0]],
    hits: [{ f: 10, n: 4, seg: PRT_TEETH, pad: 22, dmg: 30, stun: 22, bstun: 12, kb: [180, 0], stop: 6, h: 'low', fx: 'prtKeyHit', sfx: 'prtKeyStick', chip: 3 }],
    script: prtStabScript,
    ev: [[5, 'prtJingleFx'], [10, 'prtStabFx'], [18, 'prtTurnFx']],
    cancel: ['X'], cw: [10, 26],
  },
  SU: {
    name: 'Escotilha', s: 4, a: 12, r: 22, special: true,
    desc: 'Anti-aéreo: a chave sobe num arco de rebatida, invulnerável no começo, dois acertos que lançam. Depois a chave segue e abre a escotilha acima dele.',
    anim: [[0, 'ready'], [2, { p: 'prtBatLow', gh: 0.3 }, 'o'], [4, { p: 'prtBatUp', gh: 1 }, 'snap'], [8, 'prtBatTop'], [10, { p: 'prtSky', gh: 1 }, 'snap'], [14, { p: 'prtSky', gh: 0.6 }], [16, { p: 'prtSkyEmpty', gh: 0.2 }, 'o'], [28, { p: 'prtSkyEmpty', gh: 0 }], [38, 'ready', 'sine']],
    inv: [1, 6],
    hits: [
      { f: 4, n: 4, seg: [PRT_TEETH, PRT_SHAFT], pad: 30, dmg: 28, stun: 30, bstun: 12, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'prtBatHit', sfx: 'prtBat' },
      { f: 10, n: 5, seg: [PRT_TEETH, PRT_SHAFT], pad: 34, dmg: 36, stun: 34, bstun: 14, kb: [80, -980], akb: [80, -1000], stop: 7, h: 'mid', fx: 'prtBatHit', sfx: 'prtBat', big: 1 },
    ],
    script: prtSkyScript,
    ev: [[2, 'prtJingleFx'], [4, 'prtBatFx'], [10, 'prtBatFx'], [14, 'prtThrowFx']],
    cancel: ['X'], cw: [8, 22],
  },
  SB: {
    name: 'Porta de Pé', s: 9, a: 4, r: 22, special: true,
    desc: 'Bate no chão, 90 atrás dele, uma porta solta de boca virada para ele. A batida acerta quem estiver atrás. É armadilha para o rival, não rota de fuga.',
    anim: [[0, 'ready'], [5, { p: 'prtSlamW', gh: 0.2 }, 'o'], [9, { p: 'prtSlam', gh: 0.8 }, 'snap'], [13, 'prtSlam'], [20, { p: 'prtSlamEnd', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [5, -60], [9, 0]],
    hits: [{ f: 9, n: 4, box: [-180, -190, 170, 190], dmg: 36, stun: 24, bstun: 13, kb: [300, 0], stop: 7, h: 'mid', fx: 'prtSlamHit', sfx: 'prtSlam', big: 1 }],
    script: prtSlamScript,
    ev: [[5, 'prtJingleFx'], [9, 'prtStandFx']],
    cancel: ['X'], cw: [9, 26],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Chave em Mergulho', s: 8, a: 3, r: 16, air: true, special: true, landLag: 6,
    desc: 'No ar, arremessa a chave a 45° para baixo: um alçapão abre onde ela cravar. Acerta 30 no caminho.',
    anim: [[0, 'prtFall'], [4, { p: 'prtAirThrowW', gh: 0.2 }, 'o'], [8, { p: 'prtAirThrow', gh: 0.6 }, 'snap'], [14, 'prtAirThrow'], [27, { p: 'prtFall', gh: 0, spear: 0 }, 'sine']],
    proj: [[8, 'prtKey', { dive: 1 }]],
    ev: [[4, 'prtJingleFx'], [8, 'prtThrowFx']],
  },
  JSD: {
    name: 'Pisar no Alçapão', s: 7, a: 18, r: 12, air: true, special: true, landEnds: true, landLag: 8,
    desc: 'Mergulho reto de pé. Sobre um alçapão dele, entra e sai pela outra porta já batendo. Sem porta, é um pisão que quica o rival no chão.',
    anim: [[0, 'prtFall'], [4, { p: 'prtStompW', gh: 0.3 }, 'o'], [7, { p: 'prtStomp', gh: 1 }, 'snap'], [25, { p: 'prtStomp', gh: 0.6 }], [37, { p: 'prtFall', gh: 0 }, 'sine']],
    impulse: [[7, 1700, 0]],
    hits: [{ f: 7, n: 18, seg: [PRT_LEG, PRT_TEETH], pad: 26, dmg: 48, stun: 24, bstun: 13, kb: [200, -260], akb: [180, 760], gb: true, stop: 8, h: 'high', fx: 'prtSlamHit', sfx: 'prtSlam', big: 1, chip: 4 }],
    ev: [[4, 'prtJingleFx'], [7, 'prtStompFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'prtStompLand', o: {}, mv: 'JSD' }); },
  },
  // ---------- saídas de porta (fora da contagem dos 49: só saem pela travessia) ----------
  // 1–9: a saída vista (folhas abrindo, ele saindo de lado, invulnerável, parado na boca); 10: a velocidade girada e 14
  // ativos, com a Rebatida
  SF_out: {
    name: 'Saída do Mergulho', hidden: true, air: true, landEnds: true, landLag: 8, s: 10, a: 14, r: 16,
    anim: [[0, { p: 'prtEmerge', gh: 0.4, glow: 0.6 }], [5, { p: 'prtEmerge', hip: [6, -84], gh: 0.6, glow: 1 }, 'sine'], [9, { p: 'prtLanceW', turn: 0, gh: 0.6 }, 'o'], [10, { p: 'prtOutHit', gh: 1 }, 'snap'], [20, { p: 'prtLance2', gh: 0.8 }, 'sine'], [26, { p: 'prtRamEnd', gh: 0.2 }, 'o'], [40, 'ready', 'sine']],
    inv: [1, 9],
    hits: [{ f: 10, n: 14, seg: [PRT_TEETH, PRT_ARM, ['hip', 'neck']], pad: 30, dmg: 52, stun: 30, bstun: 14, kb: [700, -260], akb: [700, -320], stop: 8, h: 'mid', fx: 'prtBatHit', sfx: 'prtBat', big: 1, prtBat: true }],
    ev: [[1, 'prtEmergeFx'], [10, 'prtLanceFx']],
    cancel: ['X'], cw: [10, 30],
  },
  JSD_out: {
    name: 'Saída do Alçapão', hidden: true, air: true, landEnds: true, landLag: 8, s: 10, a: 14, r: 14,
    anim: [[0, { p: 'prtEmerge', gh: 0.4, glow: 0.6 }], [5, { p: 'prtEmerge', hip: [4, -86], gh: 0.6, glow: 1 }, 'sine'], [9, { p: 'prtStompW', turn: 0, gh: 0.6 }, 'o'], [10, { p: 'prtOutDrop', gh: 1 }, 'snap'], [22, { p: 'prtStomp', gh: 0.6 }, 'sine'], [38, { p: 'prtFall', gh: 0 }, 'sine']],
    inv: [1, 9],
    hits: [{ f: 10, n: 14, seg: [PRT_LEG, PRT_TEETH, ['hip', 'neck']], pad: 30, dmg: 44, stun: 26, bstun: 13, kb: [240, -320], akb: [260, 700], gb: true, stop: 8, h: 'high', fx: 'prtBatHit', sfx: 'prtBat', big: 1, prtBat: true }],
    ev: [[1, 'prtEmergeFx'], [10, 'prtStompFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'prtStompLand', o: {}, mv: 'JSD_out' }); },
  },
  // ---------- supremo ----------
  X: {
    name: 'A Casa de Mil Portas', super: true, special: true, freeze: 20, s: 16, a: 8, r: 26,
    desc: 'Gira a chave no ar e a tela se fecha numa fechadura de luz: o rival cai num corredor sem fim de portas e, a cada saída, o Porteiro já está na porta seguinte para rebater. No fim, o rival cai dentro da fechadura da chave erguida e ela gira: clac.',
    anim: [[0, 'ready'], [4, { p: 'prtTurn', gh: 0.3 }, 'o'], [10, { p: 'prtXRaise', gh: 0.6, aux: 0 }, 'o'], [13, { p: 'prtXRaise', aux: 1 }, 'snap'], [16, { p: 'prtLance', gh: 1, glow: 1 }, 'snap'], [24, { p: 'prtLance', gh: 0.6 }], [34, { p: 'prtRamEnd', gh: 0 }, 'o'], [50, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f < 8) F.vx = 0;
      else if (f <= 23) chaseTo(F, O, 60, 1400);
      else F.vx *= 0.8;
    },
    hits: [{ f: 16, n: 8, seg: [PRT_TEETH, PRT_ARM, ['hip', 'neck']], pad: 34, dmg: PRT_X_OPEN, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'prtBatHit', sfx: 'prtXLock', chip: 24, g: 60, big: 2, cine: 'prtHall' }],
    ev: [[2, 'prtXCall'], [8, 'prtLanceFx']],
  },
});

// ---------- cinemática do supremo: A Casa de Mil Portas ----------
// a animação dele: gira a chave no ar; some nas portas do corredor e aparece em cada porta seguinte já armando a
// Rebatida; no fim ergue a chave e ela gira na fechadura
function prtXAnimKeys() {
  const k = [[0, { p: 'prtXRaise', glow: 1 }], [12, { p: 'prtXRaise', aux: 1, glow: 1 }, 'snap'], [24, { p: 'prtXRaise', aux: 0 }, 'snap'], [34, { p: 'prtEmerge', vis: 0.4 }, 'o'], [44, { p: 'prtEmerge', vis: 0 }, 'sine']];
  for (const [f] of PRT_X_BATS) {
    k.push([f - 12, { p: 'prtEmerge', vis: 0 }], [f - 8, { p: 'prtBat', vis: 1, gh: 0.6 }, 'o'], [f, { p: 'prtBatUp', vis: 1, gh: 1, glow: 1 }, 'snap'],
      [f + 6, { p: 'prtBatTop', vis: 1, gh: 0.5 }], [f + 14, { p: 'prtEmerge', vis: 0, gh: 0 }, 'sine']);
  }
  k.push([226, { p: 'prtEmerge', vis: 0 }], [236, { p: 'prtXRaise', vis: 1, glow: 1, aux: 0 }, 'o'], [PRT_X_FINAL - 2, { p: 'prtXRaise', vis: 1, glow: 1, aux: 0 }],
    [PRT_X_FINAL, { p: 'prtXRaise', aux: 1, glow: 1 }, 'snap'], [PRT_X_FINAL + 8, { p: 'prtTurn', aux: 0, glow: 0.4 }, 'o'], [280, { p: 'prtBow', glow: 0 }, 'o'], [PRT_X_LEN, 'ready', 'sine']);
  return k;
}
PRT_DEF.anims['cine.prtHall'] = { k: prtXAnimKeys(), blend: 2 };

CINE.prtHall = {
  len: PRT_X_LEN, aAnim: 'cine.prtHall',
  vAnim: [[0, 'cineHit'], [30, 'prtDrop'], [240, 'airHit']],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad;
    const vx = clamp(D.x, -lim + 300, lim - 300);
    emit(M, 'prtXSetup', A, { target: D.slot, cx: vx, side: f });
    const a = [[0, A.x, 0], [12, A.x, -70, 'o'], [24, A.x, -60, 'sine'], [40, vx - f * 160, 0, 'sine']];
    const v = [[0, D.x, D.y], [24, vx, -40, 'o'], [56, vx, -120, 'sine']];
    PRT_X_BATS.forEach(([fr], i) => {
      // o Porteiro na porta seguinte, um lado de cada vez; o rival chega caindo e sai rebatido
      const s = i % 2 ? -f : f;
      a.push([fr - 10, vx - s * 120, 0, 'h'], [fr, vx - s * 100, 0, 'o'], [fr + 12, vx - s * 100, 0]);
      // alturas contidas: o rival (com arma comprida) fica inteiro abaixo do HUD no plano conjunto
      v.push([fr - 2, vx - s * 30, -100 - i * 6, 'i2'], [fr + 8, vx + s * 50, -140 - i * 5, 'o']);
    });
    a.push([224, vx - f * 100, 0, 'h'], [PRT_X_FINAL, vx - f * 70, 0, 'o'], [PRT_X_LEN, vx - f * 70, 0]);
    v.push([220, vx, -180, 'sine'], [244, vx - f * 10, -330, 'o'], [PRT_X_FINAL - 1, vx - f * 20, -120, 'i2']);
    return { a, v };
  },
  events: [
    [0, 'prtXLock'], [30, 'prtXHall'],
    ...PRT_X_BATS.map(([fr]) => [fr - 8, 'prtXPass']),
    ...PRT_X_BATS.map(([fr, dmg]) => [fr, 'dmg', { dmg, fx: 'prtBatHit', sfx: 'prtBat', big: 1 }]),
    [220, 'prtXSlams'], [244, 'prtXDrop'], [PRT_X_FINAL - 4, 'prtXTurn'], [PRT_X_FINAL + 6, 'prtXClose'], [290, 'prtXEnd'],
  ],
  // a Rebatida dentro do supremo: o Momento que o rival tinha no começo vira dano extra no quadro 230
  step(M, A, D, f) {
    if (f === 1) A.prtX0 = D.prtV || 0;
    if (f === 230) {
      const bonus = Math.min(40, Math.round(((A.prtX0 || 0) - PRT_BAT) * 0.03));
      if (bonus > 0 && D.hp > 1) {
        D.hp = Math.max(1, D.hp - bonus); D.comboHits++; D.comboDmg += bonus;
        emit(M, 'cineHit', A, { target: D.slot, px: D.x, py: D.y - 110, dmg: bonus, fx: 'prtBatHit', sfx: 'prtBat', big: 1, combo: D.comboHits, dir: M.cine.face, ls: 0 });
        emit(M, 'prtRebatida', A, { target: D.slot, bonus, mom: Math.round(A.prtX0), px: D.x, py: D.y - 110, bat: true });
      }
    }
    if (f === PRT_X_LEN - 2) { if (A.prtDoor) prtCloseAll(M, A, 'super'); D.prtV = 0; A.prtX0 = 0; }
  },
  // o CLAC empurra o rival para longe do Porteiro (PRT_X_PUSH)
  final: { f: PRT_X_FINAL, hit: { dmg: PRT_X_FINAL_DMG, stun: 44, kb: [PRT_X_PUSH, -320], akb: [PRT_X_PUSH, -340], wb: true, stop: 20, h: 'high', fx: 'prtXHit', sfx: 'prtXTurn', big: 2 } },
  // nas cinco rebatidas o plano é conjunto (o Porteiro inteiro embaixo, o rival caindo em cima); no CLAC, de perto
  cam: [[0, 'mid', 1.05], [20, 'victim', 1.0], [36, 'victim', 0.76], [62, 'mid', 0.7], [140, 'mid', 0.68], [212, 'mid', 0.7], [232, 'victim', 0.72],
    [PRT_X_FINAL, 'victim', 1.22], [272, 'mid', 0.78], [PRT_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// A luta é no comprimento da Chave-Mestra: LD 236, L2 224, LF 210, SD 196 e HD 264 de alcance. Com `range` 150 a IA
// andava até a distância do L1 (152) e entrava no alcance de quase todo o elenco antes de golpear (44,9% de vitória).
// As portas rendem pouco na mão da IA (o par fica aberto ~4% da luta e o rival quase nunca cai num alçapão fora dos
// combos), então o alcance é que segura o Porteiro na faixa.
const PRT_AI_LONG = [160, 225];
const PRT_AI_LONG_ROUTES = [['LD', 'LD2', 'LCD'], ['LF', 'LF2', 'LCF'], ['L2'], ['HD'], ['SD']];
// abre o par com a chave e a escotilha, põe alçapão sob o rival lançado, mergulha no próprio alçapão e espera na saída
// com a Rebatida quando o Momento do rival passa de 1200. A IA dos outros não conhece portas.
function prtFloorUnder(F, x) { return F.prtDoor.some(d => d.surf === 'floor' && Math.abs(d.x - x) <= PRT_MOUTH); }
function prtAiHook(AI, M, F, O, dist) {
  if (!F.prtDoor || M.phase !== 'fight') return undefined;
  const R = () => aiRand(AI), mom = O.prtV || 0, pair = prtPair(F);
  if (!aiFree(F)) return undefined;
  if (F.meter >= 100 && dist < 240 && R() < 0.05) return IN.SUPER;
  // o rival cai rápido das portas: espera na saída com a Rebatida
  if (mom > 1200 && O.y < -30 && dist < 230) {
    if (O.y > -230 && O.vy > 0 && R() < 0.45) return aiPress(AI, F, 'HU');
    if (R() < 0.6) return 0;
  }
  // anti-aéreo
  if (O.y < -90 && O.vy < 300 && dist < 200 && R() < 0.12) return aiPress(AI, F, 'SU');
  // alçapão sob o rival lançado (ou a escotilha sobre o alçapão que já existe)
  if (O.st === 'juggle' && O.y < -50 && !prtFloorUnder(F, O.x)) {
    const ahead = (O.x - F.x) * F.face;
    if (ahead > 90 && ahead < 200 && R() < 0.35) return aiPress(AI, F, 'SD');
  }
  if (F.prtDoor.length === 1 && F.prtDoor[0].surf === 'floor' && Math.abs(F.prtDoor[0].x - F.x) < 60 && R() < 0.05) return aiPress(AI, F, 'SU');
  // abrir portas: sem nenhuma, a chave; com uma, o alçapão à frente ou a porta de pé atrás
  if (F.prtDoor.length < 2 && dist > 240 && !(F.cd.SN > 0) && R() < 0.035) return aiPress(AI, F, 'SN');
  if (F.prtDoor.length === 1 && dist > 160 && dist < 340 && R() < 0.02) return aiPress(AI, F, 'SD');
  if (dist < 150 && (O.x - F.x) * F.face < 0 && R() < 0.15) return aiPress(AI, F, 'SB');
  // com o par aberto, o mergulho na porta
  if (pair && dist > 200 && dist < 520 && !(F.cd.SF > 0) && R() < 0.02) return aiPress(AI, F, 'SF');
  // no comprimento da chave: abre com o golpe de alcance longo antes de entrar no alcance do rival
  if (O.y > -30 && dist > PRT_AI_LONG[0] && dist < PRT_AI_LONG[1] && R() < 0.02) return aiStartCombo(AI, M, F, O, aiPick(AI, PRT_AI_LONG_ROUTES));
  return undefined;
}

AI_PLUS.gate = {
  plan: 'poke', range: 190, keep: 260,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'], far: ['SN'], mid: ['HF', 'SD', 'KF'], approach: ['HF', 'KF', 'LF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['HD'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'H'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  aiHook: prtAiHook,
};
