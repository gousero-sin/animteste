// Ceifador de Sangue — especiais, ↓ e ← pesado, os especiais no ar, o supremo e a IA.
//   especial      Crescente Derramado   varre a foice de lado; com Gume ≥ 30 o sangue se solta e voa (gasta 30)
//   → especial    Roda de Gadanha       avança com a foice girando de pé à frente dele (bloqueada, derrama 20)
//   ↓ especial    Abrir a Veia          paga 40 de vida no quadro 8 e a lâmina cresce em sangue (recarga 45)
//   ↑ especial    Ceifa ao Zênite       sobe com a lâmina girando por cima da cabeça
//   ← especial    Colher                passa a lâmina por trás do rival e o traz; o gume volta para as veias (recarga 60)
//   ↓ pesado      Cova                  crava a lâmina no chão e a arranca com terra
//   ← pesado      Poda da Nuca          a lâmina entra por cima do ombro do rival e puxa; colhe metade
//   no ar         Crescente Cadente     corta para baixo; com sangue no gume, ele desce voando a 40°
//   no ar ↓       Moinho                desce enrolado no cabo, girando até o chão
//   supremo       Safra Rubra           CINE.cefSafra
'use strict';

const CEF_SF_PARA = 110;          // a Roda não atravessa o rival: para a esta distância
// a abertura do supremo leva os +13% de dano dos golpes (aprovados pelo usuário em 05/12/2026: 20 → 23); os eventos da
// cinemática (eitos, feixe, corte) ficam como na ficha
const CEF_X_ABRE = 23, CEF_X_LEN = 300, CEF_X_FIM = 250, CEF_X_FEIXE = 200, CEF_X_VEIA = 20, CEF_X_SEARA = 60;
const CEF_X_EITOS = [[100, 16], [118, 18], [136, 20], [154, 22], [172, 24]];
const CEF_X_FEIXE_DMG = 50, CEF_X_FIM_DMG = 110, CEF_X_FIM_KB = 820, CEF_X_BONUS_DIV = 6, CEF_X_BONUS_MAX = 20;
const CEF_X_LADO = 170;           // de que distância do rival cada passada começa e termina

Object.assign(CEF_DEF.poses, cefPoses({
  // Crescente Derramado: a foice vai para trás do ombro e varre de lado, na altura do peito
  cefSNW: cefMira({ hip: [-14, -76], ln: -12, hd: 6, hB: [-30, 10], fF: [40, 0], fB: [-46, 0] }, -168, [-56, -206]),
  cefSN: cefMira({ hip: [16, -70], ln: 24, hd: 2, hB: [-26, 30], fF: [60, 0], fB: [-48, 0] }, -68, [172, -122]),
  // Roda de Gadanha: a mão no meio do cabo, o braço esticado; a foice gira de pé como roda à frente dele
  cefRoda: { hip: [10, -76], ln: 14, hd: 0, hF: [40, -10], hB: [-24, 30], fF: [44, 0], fB: [-40, 0], sa: -90, sg: 84 },
  // Ceifa ao Zênite: o braço da frente para o alto, a lâmina girando por cima da cabeça
  cefZenite: { hip: [0, -92], ln: -10, hd: -20, hF: [16, -58], hB: [-30, 10], fF: [12, -30], fB: [-10, -18], sa: -40, sg: 70 },
  // Colher: preparo alto e para trás; a lâmina vai longe, por trás do rival, e volta para o ombro (cefColher)
  cefSBW: cefMira({ hip: [-20, -78], ln: -18, hd: 4, hB: [-30, -10], fF: [36, 0], fB: [-48, 0] }, -176, [-70, -212]),
  cefSB: cefMira({ hip: [28, -62], ln: 32, hd: -2, hB: [-30, 26], fF: [74, 0], fB: [-44, 0] }, -76, [182, -136]),
  // Cova: agachado, o cabo deitado, a lâmina crava de ponta no chão; e a arrancada com a terra
  cefCovaW: cefMira({ hip: [-10, -84], ln: -14, hd: 4, hB: [-30, 0], fF: [36, 0], fB: [-44, 0] }, -120, [40, -214]),
  cefCova: cefMira({ hip: [16, -50], ln: 40, hd: 6, hB: [-24, 30], fF: [62, 0], fB: [-46, 0] }, 0, [140, -8]),
  cefCovaSai: cefMira({ hip: [6, -78], ln: 2, hd: -16, hB: [-30, 20], fF: [50, 0], fB: [-42, 0] }, 50, [150, -120], { aux: 1 }),
  // Poda da Nuca: o cabo por cima, a lâmina pendurada desce na nuca do rival e puxa
  cefHBW: cefMira({ hip: [-10, -82], ln: -10, hd: 0, hB: [-30, 10], fF: [36, 0], fB: [-44, 0] }, -70, [60, -236]),
  cefHB: cefMira({ hip: [6, -80], ln: 6, hd: -4, hB: [-26, 26], fF: [48, 0], fB: [-42, 0] }, -10, [140, -132]),
  // no ar: o corte para baixo (o crescente sai daqui) e o moinho (enrolado no cabo)
  cefJS: cefMira({ hip: [0, -90], ln: 28, hd: 8, hB: [-24, 26], fF: [8, -40], fB: [-20, -26] }, -40, [128, -70]),
  cefMoinho: { hip: [0, -84], ln: 40, hd: 20, hF: [26, 20], hB: [12, 30], sb: 60, fF: [20, -44], fB: [-6, -36], sa: -10, sg: 84 },
  // supremo
  cefXW: cefMira({ hip: [-16, -78], ln: -14, hd: 4, hB: [-30, 4], fF: [38, 0], fB: [-48, 0] }, -172, [-64, -210]),
  cefX: cefMira({ hip: [26, -62], ln: 32, hd: 0, hB: [-30, 26], fF: [70, 0], fB: [-46, 0] }, -70, [190, -132]),
  cefXVeia: { hip: [-6, -74], ln: 12, hd: 18, hF: [20, -26], hB: [40, -40], fF: [36, 0], fB: [-40, 0], sa: -94, sg: 146, glow: 1 },
  cefXEitoW: { hip: [-16, -70], ln: -8, hd: 6, hF: [-22, -36], hB: [-36, -12], sb: 56, fF: [42, 0], fB: [-48, 0], sa: -166, sg: 70 },
  cefXEito: { hip: [20, -54], ln: 32, hd: 4, hF: [52, 20], hB: [26, 32], sb: 64, fF: [66, 0], fB: [-48, 0], sa: 70, sg: 96, aux: 1 },
  cefXOmbro: { hip: [-4, -82], ln: 2, hd: 10, hF: [24, -40], hB: [-20, 30], fF: [24, 0], fB: [-28, 0], sa: -170, sg: 120, turn: 0 },
  cefXPuxa: { hip: [12, -66], ln: 28, hd: -6, hF: [44, 0], hB: [-30, 20], fF: [56, 0], fB: [-40, 0], sa: -170, sg: 130 },
}));

// a Roda avança até CEF_SF_PARA do rival e não passa dele (o rival lido do fim do quadro anterior: igual nos dois slots)
function cefRodaAnda(M, F, O, f) {
  if (f > 30) return;
  const sobra = cefGapAnt(F, O) - CEF_SF_PARA;
  F.vx = F.face * clamp(sobra / DT, 0, Math.abs(F.vx));
}
// Colher e Poda: quem a lâmina pegou vem trazido
function cefTraz(M, F, O) {
  if (F.cefTrazSeq === F.mvAt || !(F.hitMask & 1) || !F.confirmed || O.st !== 'hitstun') return;
  F.cefTrazSeq = F.mvAt;
  playAnim(O, 'cefTrazido');
}

Object.assign(MOVES.reaper, {
  SN: {
    name: 'Crescente Derramado', s: 13, a: 3, r: 22, special: true,
    desc: 'Varre a foice de lado. Com sangue no gume, ele se solta e voa.',
    anim: [[0, 'ready'], [8, { p: 'cefSNW', gh: 0.2 }, 'o'], [11, { p: 'cefSNW', sa: -176 }], [13, { p: 'cefSN', gh: 0.7 }, 'snap'], [16, 'cefSN'],
      [24, { p: 'cefHSai', sa: 40, gh: 0.2 }, 'o'], [31, { p: 'cefHSai', sa: 160, gh: 0 }, 'sine'], [38, { p: 'ready', sa: 264 }, 'sine']],
    vel: [[0, 0], [11, 0], [13, 200], [16, 0]],
    hits: [{ f: 13, n: 3, seg: CEF_LAM_AV, pad: CEF_PAD, dmg: 41, stun: 22, bstun: 13, kb: [300, 0], stop: 6, h: 'mid', fx: 'cefCorte', sfx: 'cefCorte', cefLam: true }],
    cefSolta: 13, cefSoltaX: 150, cefSoltaY: -122,
    ev: [[8, 'cefErgueFx'], [13, 'cefArcoFx']],
    cancel: ['X'], cw: [13, 26],
  },
  SF: {
    name: 'Roda de Gadanha', s: 9, a: 22, r: 20, special: true, multi: true,
    desc: 'Avança com a foice girando de pé à frente dele.',
    anim: [[0, 'ready'], [5, { p: 'cefRoda', sa: -150 }, 'o'], [9, { p: 'cefRoda', sa: -90, gh: 0.5 }, 'l'], [15, { p: 'cefRoda', sa: 270, gh: 0.5 }, 'l'], [21, { p: 'cefRoda', sa: 630, gh: 0.5 }, 'l'],
      [27, { p: 'cefRoda', sa: 990, gh: 0.6 }, 'l'], [31, { p: 'cefRoda', sa: 1080, gh: 0.3 }, 'o'], [40, { p: 'cefRoda', sa: 1160, gh: 0 }, 'sine'], [51, { p: 'ready', sa: 984 }, 'sine']],
    vel: [[0, 0], [8, 640], [30, 640], [31, 0]],
    script: cefRodaAnda,
    hits: [
      { f: 9, n: 3, box: [30, -224, 200, 214], dmg: 16, stun: 18, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'cefCorte', sfx: 'cefSilvo', chip: 2, cefLam: true },
      { f: 15, n: 3, box: [30, -224, 200, 214], dmg: 16, stun: 18, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'cefCorte', sfx: 'cefSilvo', chip: 2, cefLam: true },
      { f: 21, n: 3, box: [30, -224, 200, 214], dmg: 18, stun: 18, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'cefCorte', sfx: 'cefSilvo', chip: 2, cefLam: true },
      { f: 27, n: 4, box: [30, -224, 200, 214], dmg: 34, stun: 24, bstun: 14, kb: [300, -500], stop: 7, h: 'mid', fx: 'cefCorteGrande', sfx: 'cefCorteGrande', big: 1, chip: 3, cefLam: true },
    ],
    ev: [[5, 'cefRodaFx']],
    cancel: ['X'], cw: [27, 40],
  },
  SD: {
    name: 'Abrir a Veia', s: 8, a: 3, r: 16, special: true, cd: 45,
    desc: 'Passa a palma no gume: paga vida e a lâmina cresce em sangue.',
    anim: [[0, 'ready'], [5, { p: 'cefVeia', hB: [28, -22], glow: 0.3 }, 'o'], [8, { p: 'cefVeia', hB: [54, -40] }, 'snap'], [11, 'cefVeia'], [19, { p: 'cefVeia', glow: 0.4 }, 'sine'], [27, 'ready', 'sine']],
    hits: [{ f: 8, n: 3, box: [40, -164, 84, 104], dmg: 20, stun: 14, bstun: 8, kb: [140, 0], stop: 4, h: 'mid', fx: 'cefGotas', sfx: 'cefVeia', chip: 1 }],
    cefPaga: CEF_PAGA_F,
    ev: [[5, 'cefVeiaFx']],
  },
  SU: {
    name: 'Ceifa ao Zênite', s: 5, a: 16, r: 22, special: true, landEnds: true, landLag: 14, keepMomentum: true,
    desc: 'Sobe com a lâmina girando por cima da cabeça.',
    anim: [[0, 'cefAgacha'], [5, { p: 'cefZenite', sa: -40, gh: 0.5 }, 'snap'], [9, { p: 'cefZenite', sa: 100, gh: 0.5 }, 'l'], [13, { p: 'cefZenite', sa: 240, gh: 0.6 }, 'l'],
      [17, { p: 'cefZenite', sa: 320, gh: 0.6 }, 'l'], [21, { p: 'cefZenite', sa: 340, gh: 0.3 }, 'o'], [32, { p: 'cefFall', sa: 268, gh: 0 }, 'sine'], [43, { p: 'cefFall', sa: 268 }]],
    inv: [1, 6],
    impulse: [[5, -1232, 140]],
    hits: [
      { f: 5, n: 4, seg: CEF_LAM, pad: CEF_PAD, dmg: 29, stun: 30, bstun: 12, kb: [60, -700], akb: [60, -700], stop: 5, h: 'mid', fx: 'cefCorte', sfx: 'cefCorte', cefLam: true },
      { f: 11, n: 6, seg: CEF_LAM, pad: CEF_PAD, dmg: 43, stun: 30, bstun: 14, kb: [180, -1000], akb: [180, -1000], stop: 7, h: 'high', fx: 'cefCorteGrande', sfx: 'cefCorteGrande', big: 1, cefLam: true },
    ],
    ev: [[5, 'cefZeniteFx']],
  },
  SB: {
    name: 'Colher', s: 14, a: 4, r: 24, special: true, cd: 60,
    desc: 'Passa a lâmina por trás do rival e o traz. O sangue do gume volta para as veias.',
    anim: [[0, 'ready'], [9, { p: 'cefSBW', gh: 0.2 }, 'o'], [12, { p: 'cefSBW', sa: -184 }], [14, { p: 'cefSB', gh: 0.6 }, 'snap'], [18, 'cefSB'],
      [26, { p: 'cefColher', gh: 0.2 }, 'o'], [34, { p: 'cefColher', hip: [-12, -72] }, 'sine'], [42, 'ready', 'sine']],
    vel: [[0, 0], [12, 0], [14, 220], [17, 0], [19, -180], [26, 0]],
    script: cefTraz,
    hits: [{ f: 14, n: 4, seg: CEF_LAM_AV, pad: CEF_PAD, dmg: 50, stun: 26, bstun: 14, kb: [0, 0], pullTo: 80, stop: 7, h: 'mid', fx: 'cefColhe', sfx: 'cefColhe', big: 1, cefLam: true, cefColhe: 1 }],
    ev: [[9, 'cefErgueFx'], [14, 'cefArcoFx']],
    cancel: ['X'], cw: [14, 30],
  },
  HD: {
    name: 'Cova', s: 16, a: 4, r: 24,
    desc: 'Crava a lâmina no chão e a arranca com terra.',
    anim: [[0, 'ready'], [8, { p: 'cefCovaW', gh: 0.2 }, 'o'], [13, { p: 'cefCovaW', sa: -128 }], [16, { p: 'cefCova', gh: 0.6 }, 'snap'], [20, 'cefCova'],
      [27, { p: 'cefCovaSai', gh: 0.3 }, 'o'], [34, { p: 'cefCovaSai', sa: 180, gh: 0 }, 'sine'], [44, { p: 'ready', sa: 264 }, 'sine']],
    vel: [[0, 0], [13, 0], [16, 180], [19, 0]],
    hits: [{ f: 16, n: 4, seg: CEF_LAM, pad: CEF_PAD, dmg: 66, stun: 26, bstun: 14, kb: [60, -900], stop: 8, h: 'low', g: 30, fx: 'cefTerra', sfx: 'cefTerra', big: 1, cefLam: true }],
    ev: [[8, 'cefErgueFx'], [16, 'cefCovaFx']],
    cancel: ['X'], cw: [16, 30],
  },
  HB: {
    name: 'Poda da Nuca', s: 13, a: 4, r: 22,
    anim: [[0, 'ready'], [8, { p: 'cefHBW', gh: 0.2 }, 'o'], [13, { p: 'cefHB', gh: 0.6 }, 'snap'], [17, 'cefHB'], [26, { p: 'cefColher', gh: 0 }, 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [9, 120], [13, 0], [18, -120], [24, 0]],
    script: cefTraz,
    hits: [{ f: 13, n: 4, seg: CEF_LAM, pad: CEF_PAD, dmg: 52, stun: 24, bstun: 14, kb: [0, 0], pullTo: 74, stop: 7, h: 'high', fx: 'cefPoda', sfx: 'cefPoda', cefLam: true, cefColhe: 0.5 }],
    ev: [[13, 'cefArcoFx']],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Crescente Cadente', s: 9, a: 4, r: 20, air: true, special: true, landLag: 8,
    desc: 'Corta para baixo no ar. Com sangue no gume, ele desce voando.',
    anim: [[0, 'cefFall'], [5, { p: 'cefArW', gh: 0.2 }, 'o'], [9, { p: 'cefJS', gh: 0.6 }, 'snap'], [13, 'cefJS'], [33, { p: 'cefFall', gh: 0 }, 'sine']],
    hits: [{ f: 9, n: 4, seg: CEF_LAM, pad: CEF_PAD, dmg: 38, stun: 18, kb: [200, -160], akb: [180, 600], stop: 5, h: 'high', fx: 'cefCorte', sfx: 'cefCorte', cefLam: true }],
    cefSolta: 9, cefSoltaX: 130, cefSoltaY: -80, cefSoltaAng: 40,
    ev: [[9, 'cefArcoFx']],
  },
  JSD: {
    name: 'Moinho', s: 6, a: 22, r: 12, air: true, special: true, landEnds: true, landLag: 12, multi: true,
    desc: 'Desce enrolado no cabo, girando até o chão.',
    anim: [[0, 'cefFall'], [6, { p: 'cefMoinho', rot: 0, gh: 0.5 }, 'o'], [14, { p: 'cefMoinho', rot: 360, gh: 0.6 }, 'l'], [22, { p: 'cefMoinho', rot: 720, gh: 0.6 }, 'l'], [28, { p: 'cefMoinho', rot: 1080, gh: 0.5 }, 'l'], [40, { p: 'cefFall', rot: 1080, gh: 0 }, 'sine']],
    impulse: [[6, 1100, 260]],
    hits: [
      { f: 6, n: 4, box: [-60, -200, 210, 230], dmg: 18, stun: 22, kb: [100, -200], akb: [100, 300], stop: 3, h: 'high', fx: 'cefCorte', sfx: 'cefSilvo', cefLam: true },
      { f: 12, n: 4, box: [-60, -200, 210, 230], dmg: 18, stun: 22, kb: [100, -200], akb: [100, 300], stop: 3, h: 'high', fx: 'cefCorte', sfx: 'cefSilvo', cefLam: true },
      { f: 19, n: 9, box: [-60, -200, 210, 230], dmg: 32, stun: 24, kb: [260, -260], akb: [200, 900], gb: true, stop: 7, h: 'high', fx: 'cefCorteGrande', sfx: 'cefCorteGrande', big: 1, cefLam: true },
    ],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'cefPisaFx', o: { forte: 1 }, mv: 'JSD' }); },
    ev: [[6, 'cefRodaFx']],
  },
  // ---------- supremo ----------
  X: {
    name: 'Safra Rubra', super: true, special: true, freeze: 20,
    desc: 'O palco vira seara e ele ceifa.',
    s: 18, a: 8, r: 24,
    anim: [[0, 'ready'], [8, { p: 'cefXW', glow: 1 }, 'o'], [16, { p: 'cefXW', sa: -184, glow: 1 }], [18, { p: 'cefX', gh: 0.7, glow: 1 }, 'snap'], [26, 'cefX'], [36, { p: 'cefHSai', sa: 60, gh: 0 }, 'o'], [50, 'ready', 'sine']],
    // recolhe no flash e dispara ainda com o tempo parado; para com a lâmina por trás do rival
    script(M, F, O, f) {
      if (f < 8) F.vx = 0;
      else if (f <= 24) cefChase(F, O, 170, 1400);
      else F.vx *= 0.8;
    },
    hits: [{ f: 18, n: 8, seg: CEF_LAM_AV, pad: CEF_PAD, dmg: CEF_X_ABRE, stun: 40, bstun: 26, kb: [60, -160], stop: 10, h: 'mid', fx: 'cefCorteGrande', sfx: 'cefXAbre', chip: 20, g: 60, big: 2, unblock: true, cefLam: true, cine: 'cefSafra' }],
    ev: [[2, 'cefXChama'], [18, 'cefArcoFx']],
  },
});

// ---------- cinemática do supremo: Safra Rubra ----------
// A lâmina por trás prende o rival. Ele passa as duas palmas no gume e a lâmina triplica em sangue; do piso nasce uma
// seara de hastes rubras até o peito do rival e o palco tinge de palha quente (cor cheia). Cinco passadas de ceifa abrem
// eitos e atravessam o rival (a cada passada ele sai do outro lado); as hastes cortadas se fecham num feixe amarrado em
// volta dele; e, de costas, com a foice no ombro, um puxão só abre o feixe ao meio. A seara é do fx/reaper-cine.js.
// as passadas: [início, fim] de cada travessia (a de número ímpar vai para a frente, a par volta)
const CEF_X_PASSA = CEF_X_EITOS.map(([f]) => [f - 8, f + 4]);
function cefXAnim() {
  const k = [[0, { p: 'cefX', glow: 1 }], [18, { p: 'cefX', hip: [30, -60] }], [CEF_X_VEIA - 2, 'ready', 'o'], [CEF_X_VEIA + 8, { p: 'cefXVeia', hB: [30, -30] }, 'o'],
    [CEF_X_VEIA + 18, { p: 'cefXVeia', hB: [56, -44] }, 'sine'], [CEF_X_VEIA + 28, { p: 'cefXVeia', hB: [30, -30] }, 'sine'], [CEF_X_SEARA - 4, { p: 'cefAlert', glow: 1 }, 'o'], [CEF_X_SEARA + 20, { p: 'cefAlert', hd: -14, glow: 1 }, 'sine']];
  CEF_X_PASSA.forEach(([a, b], i) => {
    const volta = i % 2 ? 1 : 0;
    k.push([a - 6, { p: 'cefXEitoW', turn: volta, gh: 0.3 }, 'o'], [a + 6, { p: 'cefXEito', turn: volta, gh: 0.8 }, 'snap'], [b + 4, { p: 'cefXEito', turn: volta, sa: 120, gh: 0.3 }, 'o']);
  });
  k.push([CEF_X_FEIXE - 8, { p: 'ready', turn: 0 }, 'sine'], [CEF_X_FEIXE, { p: 'cefXVeia', turn: 0, glow: 1 }, 'o'], [CEF_X_FEIXE + 24, { p: 'cefXOmbro', turn: 0 }, 'o'],
    [CEF_X_FIM - 6, { p: 'cefXOmbro', hd: 16 }, 'sine'], [CEF_X_FIM, { p: 'cefXPuxa', gh: 0.8, glow: 1 }, 'snap'], [CEF_X_FIM + 14, { p: 'cefXPuxa', gh: 0.2, glow: 0.4 }], [CEF_X_LEN, 'ready', 'sine']);
  return { k, blend: 2 };
}
CEF_DEF.anims['cine.cefSafra'] = cefXAnim();

// o rival amarrado no feixe (as hastes cortadas fecham em volta dele)
Object.assign(GENERIC_ANIMS, {
  cefAmarrado: {
    k: [[0, { p: 'stand', hF: [8, 44], hB: [-8, 44], ln: 0, hd: 14, fF: [6, 0], fB: [-6, 0] }], [14, { p: 'stand', hF: [6, 42], hB: [-6, 42], ln: -2, hd: 22, fF: [6, 0], fB: [-6, 0] }, 'sine'],
      [28, { p: 'stand', hF: [8, 44], hB: [-8, 44], ln: 0, hd: 14, fF: [6, 0], fB: [-6, 0] }, 'sine']],
    loop: true, len: 28, blend: 3,
  },
});

CINE.cefSafra = {
  len: CEF_X_LEN, aAnim: 'cine.cefSafra',
  vAnim: [[0, 'cineHit'], [CEF_X_VEIA, 'cineHitLoop'], [CEF_X_FEIXE, 'cefAmarrado'], [CEF_X_FIM, 'cineHit']],
  setup(M, A, D) {
    cefInit(M, A);
    const f = A.face, lim = cefLim() - 40;
    // a seara fica onde o rival estava, com folga das paredes para as passadas
    const px = clamp(D.x, -lim + CEF_X_LADO + 60, lim - CEF_X_LADO - 60);
    A.cefXLado = -f;
    emit(M, 'cefXSetup', A, { target: D.slot, px, side: f });
    const a = [[0, A.x, 0], [16, px - f * CEF_X_LADO, 0, 'o'], [CEF_X_PASSA[0][0], px - f * CEF_X_LADO, 0]];
    CEF_X_PASSA.forEach(([a0, b0], i) => {
      const de = i % 2 ? 1 : -1;
      a.push([a0, px + de * f * CEF_X_LADO, 0], [b0, px - de * f * CEF_X_LADO, 0, 'io']);
    });
    a.push([CEF_X_LEN, px + f * CEF_X_LADO, 0]);
    return { a, v: [[0, D.x, D.y], [16, px, 0, 'o'], [CEF_X_FIM - 1, px, 0]] };
  },
  events: [
    [CEF_X_VEIA, 'cefXVeia'], [CEF_X_SEARA, 'cefXSeara'],
    ...CEF_X_EITOS.map(([f], i) => [f, 'cefXEito', { n: i }]),
    ...CEF_X_EITOS.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'cefCorteGrande', sfx: 'cefXEito', big: 1 }]),
    [CEF_X_FEIXE, 'cefXFeixe'], [CEF_X_FEIXE, 'dmg', { dmg: CEF_X_FEIXE_DMG, fx: 'cefPalha', sfx: 'cefXFeixe', big: 1 }],
    [CEF_X_FIM, 'cefXCorte'],
  ],
  // o bônus (Gume / 6, até 20) sai antes do golpe final e a foice colhe tudo o que está no gume. A direção do golpe final
  // sai das posições (o rival ficou atrás dele): se o motor não a der, ele sai para esse lado mesmo assim
  step(M, A, D, f) {
    if (f === CEF_X_FIM + 1 && !(Number.isFinite(D.vx) && D.vx * A.cefXLado > 0)) D.vx = A.cefXLado * CEF_X_FIM_KB;
    if (f !== CEF_X_FIM) return;
    cefInit(M, A);
    cefAplica(M, A);
    A.cefXLado = sgn(D.x - A.x) || -A.face;
    const extra = Math.min(CEF_X_BONUS_MAX, Math.floor(A.cefGume / CEF_X_BONUS_DIV));
    if (extra > 0 && D.hp > 1) { D.hp = Math.max(1, D.hp - extra); D.comboDmg += extra; emit(M, 'cefXBonus', A, { target: D.slot, dmg: extra, px: D.x, py: D.y - 110 }); }
    cefColhe(M, A, 1);
    A.cefSecoT = 0;
  },
  final: { f: CEF_X_FIM, hit: { dmg: CEF_X_FIM_DMG, stun: 44, kb: [CEF_X_FIM_KB, -520], akb: [CEF_X_FIM_KB, -520], wb: true, stop: 16, h: 'mid', fx: 'cefXHit', sfx: 'cefXCorte', big: 2 }, impact: { ink: [28, 1, 6], paper: [242, 214, 150] } },
  cam: [[0, 'victim', 1.15], [CEF_X_VEIA, 'mid', 1.05], [CEF_X_SEARA, 'mid', 0.82], [CEF_X_EITOS[0][0] - 10, 'victim', 0.92], [CEF_X_EITOS[4][0] + 10, 'victim', 0.92],
    [CEF_X_FEIXE, 'victim', 1.15], [CEF_X_FIM - 20, 'mid', 1.05], [CEF_X_FIM, 'victim', 1.4], [CEF_X_FIM + 20, 'mid', 0.9], [CEF_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// Lê o que a ficha pede: PAGA de longe e com vida; COLHE quando o gume é grande ou o round acaba; ARREMESSA só com
// muito sangue; molhado, cutuca da distância esticada; com o rival plantado na guarda, para de cortar (bloqueio
// derrama) e vai de bota e de Cova.
// projétil do rival vindo (filtra os parados, os inativos e os que estão longe em altura)
function cefTiroVem(M, F, dist) {
  for (const P of M.projectiles) {
    const pd = PROJ[P.type];
    if (P.dead || P.owner === F.slot || P.hold || pd.solid || (pd.active && !pd.active(P))) continue;
    if (Math.abs(P.y - (F.y - 90)) > 160) continue;
    if (Math.abs(P.x - F.x) < dist && (P.vx === 0 || sgn(F.x - P.x) === sgn(P.vx))) return true;
  }
  return false;
}
// os limiares ficam em AI_PLUS.reaper.cef (dados, para medir variações sem mexer no código)
function cefAiHook(AI, M, F, O, dist) {
  if (F.cefRound !== M.round || !aiFree(F)) return undefined;
  const P = (AI_DATA.reaper && AI_DATA.reaper.cef) || CEF_IA;
  const R = () => aiRand(AI), g = F.cefGume, vida = F.hp / F.hpMax, ext = cefAlcance(F), chao = O.y >= -1;
  // quanto tempo o rival está plantado na guarda
  if (O.st === 'block' || O.st === 'blockstun') { if (!AI.cefGuarda) AI.cefGuarda = M.frame; } else AI.cefGuarda = 0;
  const plantado = AI.cefGuarda && M.frame - AI.cefGuarda > 40;
  // COLHE: gume grande com vida curta, gume cheio, ou o round acabando
  const tarde = M.timer < 8 * 60;
  if (!(F.cd.SB > 0) && ((g >= P.colheG && vida < P.colheVida) || g >= P.colheCheio || (tarde && g >= 20))) {
    if (dist < 120 && chao && O.st !== 'attack' && R() < P.colheK) return aiStartCombo(AI, M, F, O, ['L1', 'L2', 'SB']);
    if (dist < 205 + ext && chao && R() < P.colheK) return aiPress(AI, F, 'SB');
  }
  if (g >= P.podaG[0] && g < P.podaG[1] && dist < 150 && chao && R() < 0.1) return aiPress(AI, F, 'HB');
  // PAGA: com vida, gume curto e o rival longe ou caído; nunca com projétil vindo; no máximo uma vez por round (o sangue
  // pago que derrama antes de ser colhido é vida perdida: pagar de novo a cada derrame afundava o resultado)
  const caido = O.st === 'down' || O.st === 'getup' || O.st === 'knockdown';
  if (!(F.cd.SD > 0) && AI.cefPagouR !== M.round && vida >= P.pagaVida && F.hp >= CEF_VIDA_MIN && g < P.pagaG && (dist > 340 || caido) && !cefTiroVem(M, F, 300) && R() < P.pagaK) { AI.cefPagouR = M.round; return aiPress(AI, F, 'SD'); }
  // ARREMESSA: só com muito sangue, de longe; no ar, com o rival embaixo e longe
  if (g >= 70 && dist > 420 && R() < 0.25) return aiPress(AI, F, 'SN');
  if (F.y < -60 && g >= 70 && dist > 300 && chao && O.y > F.y && R() < 0.2) return aiPress(AI, F, 'JS');
  // com o rival plantado na guarda, troca o corte pela bota (bloqueio derrama)
  if (plantado && dist < 180 && R() < 0.3) return aiPress(AI, F, R() < 0.4 ? 'K' : R() < 0.6 ? 'KD' : 'HD');
  // molhado: cutuca da distância esticada (a lâmina de sangue alcança o que o seco não alcança)
  if (ext >= 10 && !plantado && dist > 170 && dist < 185 + ext && chao && O.st !== 'attack' && R() < 0.16) return aiPress(AI, F, R() < 0.5 ? 'L1' : R() < 0.6 ? 'LF' : 'LD');
  return undefined;
}
// limiares medidos (out/porte45/reaper/eq-*.txt). Com os da ficha (pagar com vida ≥ 45% e Gume < 40; colher com Gume ≥ 60
// e vida < 55%, ou ≥ 100; Poda de 40 a 60) a CPU pagava 4,5 vezes por partida e colhia uma: o sangue pago derramava antes
// de voltar. Aqui ela paga menos (e no máximo uma vez por round, no aiHook) e colhe antes (o que não cabe fica no gume)
const CEF_IA = { pagaVida: 0.6, pagaG: 20, pagaK: 0.15, colheG: 40, colheVida: 0.95, colheCheio: 70, colheK: 0.6, podaG: [30, 40] };

// todas as chaves declaradas (o AI_PLUS só sobrescreve o que declara)
AI_PLUS.reaper = {
  plan: 'poke', range: 190, keep: 230,
  // far vazio: o Crescente sem sangue é só um corte de 13 quadros que erra de longe (o aiHook arremessa com Gume ≥ 70)
  poke: ['L1', 'LF', 'LD', 'K'], mid: ['HF', 'SF'], far: [], antiAir: ['HU', 'SU'], approach: ['LF', 'SF'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['K', 'K2', 'KC'], ['L1', 'L2', 'HF'], ['HU', 'SU'], ['L1', 'L2', 'SB']],
  punish: [['L1', 'L2', 'HF'], ['H'], ['L1', 'L2', 'SB']],
  aiHook: cefAiHook, cef: CEF_IA,
};
