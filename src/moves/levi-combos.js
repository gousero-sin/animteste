// Tiamara: os dez combos. Cada um é uma BRONCA diferente, com três tempos (o último acorda o eco da fila):
// Leve: parado Três Tapas (tapa, costas da mão, palmas nas duas orelhas · empurra); → Porta da Rua (pega pela gola, anda três
// passos com o rival na mão e o joga para fora · parede); ↓ De Castigo (torce a orelha até o chão, joelho, palma nas costas ·
// derruba); ↑ Colo Alto (pega no colo, ergue acima da cabeça e lança); ← Puxão de Orelha (arrasta pela orelha dando a volta ·
// troca de lado).
// Chute: parado Roda de Saia (dois giros com a barra do vestido e a cauda fechando · empurra); → Arrebentação (dois passos de
// sola e a quadrilada · parede); ↓ Maré Baixa (pisa o pé, varre com a cauda e senta em cima · derruba); ↑ Maré Alta (joelho,
// sobe junto e desce o calcanhar · quica); ← Virada de Maré (pisa na coxa, passa por cima e dá o coice · troca de lado).
'use strict';

Object.assign(LVT_DEF.poses, lvtPoses({
  lvtEarsW: { hip: [-12, -84], ln: -14, hd: -10, hF: [44, -36], hB: [-48, -30], fF: [22, 0], fB: [-26, 0] },
  lvtEars: { hip: [20, -76], ln: 24, hd: -12, hF: [52, -24], hB: [48, -14], fF: [46, 0], fB: [-28, 0] },
  lvtCollar: { hip: [10, -80], ln: 10, hd: -12, hF: [56, -20], hB: [44, -2], fF: [34, 0], fB: [-26, 0], aux: 1 },
  lvtMarchA: { hip: [12, -84], ln: 14, hd: -14, hF: [54, -22], hB: [-24, 24], fF: [42, 0], fB: [-34, -6], aux: 1 },
  lvtMarchB: { hip: [12, -86], ln: 14, hd: -14, hF: [54, -22], hB: [-20, 28], fF: [-26, -8], fB: [34, 0], aux: 1 },
  lvtTwist: { hip: [10, -60], ln: 34, hd: -14, hF: [46, 26], hB: [-28, 16], fF: [36, 0], fB: [-30, 0], aux: 1 },
  lvtKneel: { hip: [16, -46], ln: 20, hd: -10, hF: [48, 18], hB: [-24, -34], fF: [42, 0], fB: [-14, 0], aux: 1 },
  lvtSpankW: { hip: [12, -54], ln: 2, hd: 0, hF: [10, -60], hB: [36, 22], fF: [40, 0], fB: [-20, 0] },
  lvtSpank: { hip: [18, -48], ln: 44, hd: -20, hF: [44, 42], hB: [30, 34], fF: [42, 0], fB: [-22, 0] },
  lvtLapA: { hip: [2, -72], ln: 14, hd: -6, hF: [44, 20], hB: [36, 28], fF: [28, 0], fB: [-24, 0] },
  lvtLapB: { hip: [0, -86], ln: -10, hd: -18, hF: [30, -54], hB: [10, -60], fF: [22, 0], fB: [-22, 0] },
  lvtLapToss: { hip: [8, -90], ln: 4, hd: -26, hF: [28, -58], hB: [18, -60], fF: [22, -4], fB: [-20, 0] },
  lvtDragA: { hip: [6, -80], ln: 10, hd: -8, hF: [50, -24], hB: [-20, 28], fF: [28, 0], fB: [-26, 0], aux: 1 },
  lvtDragB: { hip: [10, -82], ln: 20, hd: -14, hF: [-46, -20], hB: [30, 20], fF: [36, -4], fB: [-30, -4], aux: 1 },
  lvtTwirlA: { hip: [4, -84], ln: 6, hd: -6, hF: [50, 0], hB: [-52, 2], fF: [10, 0], fB: [-20, -30] },
  lvtTwirlB: { hip: [8, -84], ln: -14, hd: 4, hF: [-48, 6], hB: [50, -4], fF: [84, -52], fB: [4, 0] },
  lvtTwirlC: { hip: [12, -82], ln: -22, hd: 8, hF: [-40, 12], hB: [-50, -6], fF: [4, 0], fB: [92, -66] },
  lvtHipW: { hip: [-20, -76], ln: -12, hd: 2, hF: [-30, -20], hB: [-38, 10], fF: [16, 0], fB: [-34, 0] },
  lvtHip: { hip: [42, -74], ln: -26, hd: 10, hF: [-34, -14], hB: [-46, 14], fF: [56, 0], fB: [10, 0] },
  lvtSitW: { hip: [6, -128], ln: 14, hd: -8, hF: [44, -30], hB: [-42, -26], fF: [34, -90], fB: [-6, -84] },
  lvtSit: { hip: [22, -34], ln: -8, hd: -10, hF: [30, 24], hB: [-28, 24], fF: [62, 0], fB: [-14, 0] },
  lvtTideUp: { hip: [0, -98], ln: -8, hd: -22, hF: [34, -48], hB: [-36, -40], fF: [40, -86], fB: [-10, -34] },
  lvtAxeW: { hip: [0, -98], ln: -26, hd: 6, hF: [28, 0], hB: [-40, -10], fF: [44, -182], fB: [-10, -30] },
  lvtAxe: { hip: [6, -92], ln: 26, hd: -8, hF: [28, 4], hB: [-42, -14], fF: [72, -34], fB: [-24, -40] },
  lvtClimb: { hip: [2, -96], ln: 26, hd: 0, hF: [44, 14], hB: [-34, -12], fF: [34, -48], fB: [-18, -30] },
  lvtOver: { hip: [0, -98], ln: 40, hd: 6, hF: [30, 44], hB: [-46, -8], fF: [-10, -54], fB: [-34, -60] },
  lvtMule: { hip: [-6, -84], ln: 60, hd: -40, hF: [10, 58], hB: [-10, 54], fF: [-4, 0], fB: [98, -90] },
}));

const LVT_BOX = [0, -164, 152, 138], LVT_LOW = [0, -58, 158, 58], LVT_HIGH = [-6, -250, 152, 220], LVT_FIN = [-10, -174, 178, 154];
const lvtCut = (f, box, dmg, o) => Object.assign({ f, n: 3, box, dmg, stun: 30, bstun: 14, kb: [40, 0], stop: 6, h: 'mid', fx: 'lvtSlap', sfx: 'lvtSlap' }, o);
const lvtEnd = (f, box, dmg, kb, o) => Object.assign({ f, n: 4, box, dmg, stun: 34, bstun: 18, kb, stop: 11, h: 'mid', fx: 'lvtClaw', sfx: 'lvtSlapBig', big: 2, lvtEco: 1 }, o);
const LVT_KICKED = { fx: 'lvtKick', sfx: 'lvtKick' };
// arrasta o rival pela posição dela sem tocar na altura (os combos que trocam de lado)
function lvtPin(F, O) { if (!lvtCanHold(F, O)) return; O.vx = 0; O.x = lvtFoe(O).x; O.noPush = 1; O.stunT = Math.max(O.stunT, O.sf + 8); }

Object.assign(MOVES.levi, {
  // ================= leve =================
  LC: {
    name: 'Três Tapas', multi: true, s: 6, a: 26, r: 18,
    anim: [[0, 'lvtBack'], [3, 'lvtSlapW', 'o'], [6, { p: 'lvtSlap', gh: 0.4 }, 'snap'], [12, 'lvtBackW', 'o'], [16, { p: 'lvtBack', gh: 0.5 }, 'snap'], [23, { p: 'lvtEarsW', glow: 0.4 }, 'o'], [28, { p: 'lvtEars', gh: 1 }, 'snap'], [34, 'lvtEars'], [50, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 240], [7, 0], [24, 0], [25, 420], [29, 0]],
    hits: [lvtCut(6, LVT_BOX, 30), lvtCut(16, LVT_BOX, 34), lvtEnd(28, LVT_FIN, 60, [540, 0], { akb: [500, -470], sfx: 'lvtEars' })],
    ev: [[6, 'lvtSlapFx', { x: 94, y: -132 }], [16, 'lvtSlapFx', { x: 96, y: -146, back: 1 }], [28, 'lvtEarsFx']], cancel: ['X'], cw: [28, 40],
    script(M, F, O, f) { lvtKeep(F, O, f, 7, 27, 98); },
  },
  LCF: {
    name: 'Porta da Rua', multi: true, s: 7, a: 33, r: 20,
    anim: [[0, 'lvtPoke2'], [4, 'lvtHookW', 'o'], [7, { p: 'lvtCollar', gh: 0.4 }, 'snap'], [13, 'lvtMarchA', 'sine'], [19, 'lvtMarchB', 'sine'], [25, 'lvtMarchA', 'sine'], [31, { p: 'lvtPushW', glow: 0.4 }, 'o'], [36, { p: 'lvtPush', gh: 1 }, 'snap'], [42, 'lvtPush'], [60, { p: 'ready', gh: 0 }, 'sine']],
    hits: [lvtCut(7, LVT_BOX, 31, { fx: 'lvtClaw', sfx: 'lvtGrab', stun: 34 }), lvtCut(20, LVT_BOX, 33, { fx: 'lvtPoke', sfx: 'lvtSlap' }), lvtEnd(36, LVT_FIN, 62, [880, -480], { wb: true, fx: 'lvtWaveHit', sfx: 'lvtPush' })],
    ev: [[13, 'lvtStepFx'], [19, 'lvtStepFx'], [25, 'lvtStepFx'], [36, 'lvtPushFx', { big: 1 }]], cancel: ['X'], cw: [36, 48],
    // anda três passos com o rival preso pela gola
    script(M, F, O, f) {
      F.vx = F.face * (f < 4 ? 0 : f < 8 ? 440 : f < 11 ? 60 : f < 28 ? 330 : f < 33 ? 40 : f < 38 ? 620 : 0);
      lvtKeep(F, O, f, 8, 35, 84, 0.6);
    },
  },
  LCD: {
    name: 'De Castigo', multi: true, s: 7, a: 28, r: 20,
    anim: [[0, 'lvtPinch2'], [4, 'lvtPinchW', 'o'], [7, { p: 'lvtPinch', gh: 0.4 }, 'snap'], [13, 'lvtTwist', 'o'], [18, { p: 'lvtKneel', gh: 0.4 }, 'snap'], [26, { p: 'lvtSpankW', glow: 0.4 }, 'o'], [31, { p: 'lvtSpank', gh: 1 }, 'snap'], [37, 'lvtSpank'], [55, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 220], [8, 0]],
    hits: [lvtCut(7, LVT_LOW, 31, { h: 'low', fx: 'lvtPoke', sfx: 'lvtPinch' }), lvtCut(18, LVT_LOW, 32, { h: 'low', fx: 'lvtKick', sfx: 'lvtKick' }), lvtEnd(31, [-4, -140, 160, 140], 58, [170, -470], { kd: true, h: 'low', fx: 'lvtSlap' })],
    ev: [[7, 'lvtPinchFx'], [18, 'lvtKneeFx', { low: 1 }], [31, 'lvtSpankFx']], cancel: ['X'], cw: [31, 42],
    script(M, F, O, f) { lvtKeep(F, O, f, 8, 30, 80); },
  },
  LCU: {
    name: 'Colo Alto', multi: true, s: 7, a: 38, r: 22,
    anim: [[0, 'lvtChin2'], [4, 'lvtScoopW', 'o'], [7, { p: 'lvtLapA', gh: 0.4 }, 'snap'], [15, 'lvtLapA'], [24, { p: 'lvtLapB', gh: 0.4 }, 'snap'], [34, { p: 'lvtLapB', hip: [0, -72], glow: 0.4 }, 'o'], [41, { p: 'lvtLapToss', gh: 1 }, 'snap'], [48, 'lvtLapToss'], [67, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 300], [8, 0]],
    hits: [lvtCut(7, [0, -230, 142, 220], 32, { kb: [30, -440], akb: [30, -420], stun: 46, sfx: 'lvtGrab', fx: 'lvtClaw' }), lvtCut(24, LVT_HIGH, 30, { kb: [10, -260], akb: [10, -260], stun: 46 }), lvtEnd(41, [-30, -310, 190, 280], 56, [100, -1060], { akb: [90, -1020], fx: 'lvtWaveHit' })],
    ev: [[24, 'lvtRiseFx', { small: 1 }], [41, 'lvtRiseFx']], cancel: ['X'], cw: [41, 54], jc: true,
    // o rival deita nos braços dela, sobe acima da cabeça e é jogado
    script(M, F, O, f) {
      if (f < 9 || f > 40) return;
      const u = lvtSm((f - 14) / 11), d = f > 30 ? 10 * lvtSm((f - 30) / 6) : 0;
      lvtHold(F, O, 64 - 40 * u, -66 - 92 * u + d, 0.42);
      if (f === 40) lvtFree(O);
    },
  },
  LCB: {
    name: 'Puxão de Orelha', multi: true, s: 7, a: 39, r: 19,
    anim: [[0, 'lvtHook'], [4, 'lvtHookW', 'o'], [7, { p: 'lvtDragA', gh: 0.4 }, 'snap'], [14, { p: 'lvtDragA', ln: 16 }, 'sine'], [22, { p: 'lvtDragB', gh: 0.4 }, 'sine'], [30, { p: 'lvtDragB', fF: [-20, 0], fB: [34, -4] }, 'sine'], [35, 'lvtDragA', 'o'], [39, { p: 'lvtSlapW', glow: 0.4 }, 'o'], [43, { p: 'lvtSlap', gh: 1, ln: 24 }, 'snap'], [49, 'lvtSlap'], [65, { p: 'ready', gh: 0 }, 'sine']],
    hits: [lvtCut(7, LVT_BOX, 32, { fx: 'lvtPoke', sfx: 'lvtPinch', stun: 40 }), lvtCut(24, [-100, -190, 200, 180], 30, { fx: 'lvtPoke', sfx: 'lvtPinch', stun: 38 }), lvtEnd(43, LVT_FIN, 62, [540, 0], { akb: [500, -470], fx: 'lvtSlap' })],
    ev: [[14, 'lvtStepFx'], [24, 'lvtDragFx'], [43, 'lvtSlapFx', { x: 100, y: -140, big: 1 }]], cancel: ['X'], cw: [43, 54], noPush: [12, 34],
    // dá a volta no rival sem largar a orelha
    script(M, F, O, f) {
      if (f < 12) F.vx = 0;
      if (lvtCanHold(F, O) && f >= 12 && f <= 33) lvtCross(M, F, O, f, 12, 33, 92, 0);
      if (f > 33) F.vx = 0;
      if (f >= 8 && f <= 42) { lvtPin(F, O); if (f === 42) lvtFree(O); }
    },
  },
  // ================= chute =================
  KC: {
    name: 'Roda de Saia', multi: true, s: 8, a: 32, r: 18,
    anim: [[0, 'lvtKnee2'], [4, 'lvtTwirlA', 'o'], [8, { p: 'lvtTwirlB', gh: 0.6 }, 'snap'], [15, { p: 'lvtTwirlA', gh: 0.4 }, 'sine'], [20, { p: 'lvtTwirlC', gh: 0.6 }, 'snap'], [28, { p: 'lvtTailW', gh: 0.4, glow: 0.4, hip: [-6, -66] }, 'o'], [36, { p: 'lvtTurn', gh: 1 }, 'snap'], [42, 'lvtTurn'], [58, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 260], [9, 40], [32, 40], [33, 380], [38, 0]],
    hits: [lvtCut(8, LVT_BOX, 38, LVT_KICKED), lvtCut(20, LVT_BOX, 38, LVT_KICKED), lvtEnd(36, LVT_FIN, 66, [600, -480], { fx: 'lvtKick', sfx: 'lvtTailHit' })],
    ev: [[8, 'lvtTwirlFx', { k: 0 }], [20, 'lvtTwirlFx', { k: 1 }], [36, 'lvtTwirlFx', { k: 2 }]], cancel: ['X'], cw: [36, 48],
    script(M, F, O, f) { lvtKeep(F, O, f, 9, 35, 92); },
  },
  KCF: {
    name: 'Arrebentação', multi: true, s: 8, a: 35, r: 21,
    anim: [[0, 'lvtSole2'], [4, 'lvtSoleW', 'o'], [8, { p: 'lvtSole', gh: 0.6 }, 'snap'], [15, { p: 'lvtSoleW', fF: [0, 0], fB: [-6, -46] }, 'o'], [20, { p: 'lvtSole2', gh: 0.6 }, 'snap'], [27, 'lvtSole2'], [33, { p: 'lvtHipW', glow: 0.5 }, 'o'], [39, { p: 'lvtHip', gh: 1 }, 'snap'], [46, 'lvtHip'], [64, { p: 'ready', gh: 0 }, 'sine']],
    hits: [lvtCut(8, LVT_BOX, 34, LVT_KICKED), lvtCut(20, LVT_BOX, 34, LVT_KICKED), lvtEnd(39, LVT_FIN, 62, [930, -480], { wb: true, fx: 'lvtWaveHit', sfx: 'lvtHip' })],
    ev: [[8, 'lvtSoleFx'], [20, 'lvtSoleFx', { b: 1 }], [36, 'lvtDustFx'], [39, 'lvtHipFx']], cancel: ['X'], cw: [39, 50],
    script(M, F, O, f) {
      F.vx = F.face * (f < 4 ? 0 : f < 10 ? 440 : f < 16 ? 150 : f < 22 ? 460 : f < 34 ? 70 : f < 42 ? 720 : 0);
      lvtKeep(F, O, f, 9, 38, 92, 0.6);
    },
  },
  KCD: {
    name: 'Maré Baixa', multi: true, s: 7, a: 33, r: 22,
    anim: [[0, 'lvtTail2'], [3, 'lvtStampW', 'o'], [7, { p: 'lvtStamp', gh: 0.5 }, 'snap'], [14, 'lvtTailW', 'o'], [20, { p: 'lvtTail', gh: 0.5 }, 'snap'], [26, 'lvtTailW', 'o'], [31, { p: 'lvtSitW', glow: 0.5 }, 'o'], [36, { p: 'lvtSit', gh: 1, sq: 0.92 }, 'snap'], [44, { p: 'lvtSit', sq: 1 }], [62, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 300], [8, 0], [28, 0], [29, 340], [36, 0]],
    hits: [lvtCut(7, LVT_BOX, 38, LVT_KICKED), lvtCut(20, LVT_LOW, 36, { h: 'low', fx: 'lvtKick', sfx: 'lvtTailHit' }), lvtEnd(36, [-20, -130, 170, 130], 64, [180, -470], { kd: true, fx: 'lvtKick', sfx: 'lvtStomp' })],
    ev: [[7, 'lvtStompFx'], [20, 'lvtTailFx', { x: 142 }], [36, 'lvtStompFx', { big: 1 }]], cancel: ['X'], cw: [36, 48],
    script(M, F, O, f) { lvtKeep(F, O, f, 8, 35, 76); },
  },
  KCU: {
    name: 'Maré Alta', multi: true, s: 8, a: 38, r: 22,
    anim: [[0, 'lvtHeelDn'], [4, 'lvtKneeW', 'o'], [8, { p: 'lvtKnee', gh: 0.6 }, 'snap'], [14, 'lvtCrouch', 'o'], [20, { p: 'lvtTideUp', gh: 0.7 }, 'snap'], [30, { p: 'lvtTideUp', gh: 0.4 }], [36, { p: 'lvtAxeW', glow: 0.5 }, 'o'], [42, { p: 'lvtAxe', gh: 1 }, 'snap'], [48, 'lvtAxe'], [68, { p: 'ready', gh: 0 }, 'sine']],
    hits: [lvtCut(8, [0, -230, 142, 220], 38, Object.assign({}, LVT_KICKED, { kb: [30, -460], akb: [30, -440], stun: 46 })), lvtCut(22, LVT_HIGH, 36, Object.assign({}, LVT_KICKED, { kb: [20, -300], akb: [20, -300], stun: 46 })), lvtEnd(42, [-20, -220, 184, 230], 64, [160, 900], { akb: [150, 900], gb: true, fx: 'lvtWaveHit', sfx: 'lvtStomp' })],
    ev: [[8, 'lvtKneeFx'], [16, 'lvtGeyserFx'], [42, 'lvtSoleFx', { down: 1, big: 1 }]], cancel: ['X'], cw: [42, 54], noPush: [12, 46],
    // a coluna de água leva os dois; ela desce com o calcanhar
    script(M, F, O, f) {
      if (f < 5) { F.vx = 0; return; }
      if (f < 10) { F.vx = F.face * 320; return; }
      F.vx = 0;
      if (!lvtCanHold(F, O) && F.y >= pisoY(F)) return;
      if (f >= 15 && f <= 46) {
        const u = f < 28 ? lvtSm((f - 14) / 14) : f < 40 ? 1 : 1 - (f - 39) / 8;
        lvtGo(F, F.x, -118 * u);
      }
      if (f >= 10 && f <= 41) {
        const u = lvtSm((f - 14) / 14);
        lvtHold(F, O, 78, -40 - 118 * u, 0.42);
        if (f === 41) lvtFree(O);
      }
    },
  },
  KCB: {
    name: 'Virada de Maré', multi: true, s: 7, a: 39, r: 20,
    anim: [[0, 'lvtStamp'], [4, 'lvtStampW', 'o'], [7, { p: 'lvtStamp', gh: 0.5 }, 'snap'], [14, { p: 'lvtClimb', gh: 0.3 }, 'o'], [22, { p: 'lvtOver', gh: 0.5 }, 'sine'], [30, 'lvtFall', 'sine'], [34, 'lvtLand', 'i2'], [38, { p: 'lvtTurnW', glow: 0.5 }, 'o'], [43, { p: 'lvtMule', gh: 1 }, 'snap'], [49, 'lvtMule'], [66, { p: 'ready', gh: 0 }, 'sine']],
    hits: [lvtCut(7, LVT_BOX, 38, Object.assign({}, LVT_KICKED, { stun: 40 })), lvtCut(20, [-100, -70, 200, 170], 36, Object.assign({}, LVT_KICKED, { stun: 40 })), lvtEnd(43, LVT_FIN, 66, [580, -480], { fx: 'lvtKick', sfx: 'lvtHip' })],
    ev: [[7, 'lvtStompFx'], [15, 'lvtDustFx'], [43, 'lvtSoleFx', { back: 1, big: 1 }]], cancel: ['X'], cw: [43, 54], noPush: [12, 34],
    script(M, F, O, f) {
      if (f < 5) F.vx = 0; else if (f < 9) F.vx = F.face * 260; else if (f < 14) F.vx = 0;
      if (lvtCanHold(F, O) && f >= 14 && f <= 33) lvtCross(M, F, O, f, 14, 33, 96, 176);
      if (f > 33) F.vx = 0;
      if (f >= 8 && f <= 42) { lvtPin(F, O); if (f === 42) lvtFree(O); }
    },
  },
});
